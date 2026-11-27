import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNotification } from '../../../context/NotificationContext';
import { merchService } from '../../../services/merch.service';
import api from '../../../services/api';
import {
  INITIAL_MERCH_FORM,
  generateCartesian,
  normalizeMerchToForm,
  buildMerchPayload,
  parseImageList,
  computePreviewSummary
} from '../utils/merchFormUtils';

/**
 * Hook de dominio para el modal Crear / Editar Producto Oficial en laika-gestor.
 */
export const useMerchProductForm = ({
  isOpen,
  editingItem = null,
  myEvents = [],
  defaultEventId = null,
  publishImmediately = false,
  hasGlobalEnabled = true,
  onSaved,
  onClose
}) => {
  const { success, error: showError } = useNotification();

  const [formData, setFormData] = useState(INITIAL_MERCH_FORM);
  const [formAttributes, setFormAttributes] = useState([{ name: '', values: '' }]);
  const [variants, setVariants] = useState([]);
  const [uploadType, setUploadType] = useState('file');
  const [urlDraft, setUrlDraft] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const isEditing = Boolean(editingItem?.id);

  useEffect(() => {
    if (!isOpen) return;
    const normalized = normalizeMerchToForm(editingItem);
    const nextFormData =
      !editingItem?.id && defaultEventId
        ? { ...normalized.formData, event_id: String(defaultEventId) }
        : normalized.formData;
    setFormData(nextFormData);
    setFormAttributes(normalized.formAttributes);
    setVariants(normalized.variants);
    setUploadType(normalized.uploadType);
    setUrlDraft('');
    setSubmitError(null);
  }, [isOpen, editingItem, defaultEventId]);

  const allowedEvents = useMemo(
    () => myEvents.filter((ev) => hasGlobalEnabled || ev.merch_enabled),
    [myEvents, hasGlobalEnabled]
  );

  const selectedEventName = useMemo(() => {
    const match = myEvents.find((ev) => String(ev.id) === String(formData.event_id));
    return match?.name || 'Sin evento asignado';
  }, [myEvents, formData.event_id]);

  const previewSummary = useMemo(
    () => computePreviewSummary(formData, variants),
    [formData, variants]
  );

  const updateField = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const uploadImageFile = useCallback(
    async (file) => {
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        showError('La imagen supera el límite máximo de 5 MB.');
        return;
      }
      setUploading(true);
      try {
        const res = await api.manager.uploadImage(file);
        if (res?.url) {
          setFormData((prev) => {
            const current = parseImageList(prev.image_url);
            return { ...prev, image_url: [...current, res.url].join(',') };
          });
          success('Imagen subida correctamente');
        } else {
          showError('No se recibió la URL de la imagen.');
        }
      } catch (err) {
        showError('Error al subir la imagen al servidor.');
      } finally {
        setUploading(false);
      }
    },
    [success, showError]
  );

  const handleFileInputChange = useCallback(
    async (e) => {
      const file = e.target.files?.[0];
      await uploadImageFile(file);
      e.target.value = '';
    },
    [uploadImageFile]
  );

  const handleAddImageUrl = useCallback(() => {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    setFormData((prev) => {
      const current = parseImageList(prev.image_url);
      return { ...prev, image_url: [...current, trimmed].join(',') };
    });
    setUrlDraft('');
  }, [urlDraft]);

  const handleRemoveImage = useCallback((idx) => {
    setFormData((prev) => {
      const imgs = parseImageList(prev.image_url);
      imgs.splice(idx, 1);
      return { ...prev, image_url: imgs.join(',') };
    });
  }, []);

  const handleSizeToggle = useCallback(
    (size, checked) => {
      const upperSize = size.toUpperCase();
      if (!checked) {
        setVariants((prev) =>
          prev.filter(
            (v) => !(v.attributes?.talla && v.attributes.talla.toUpperCase() === upperSize)
          )
        );
        setFormAttributes((prev) => {
          const idx = prev.findIndex((a) => a.name.toLowerCase().trim() === 'talla');
          if (idx === -1) return prev;
          const nextValues = prev[idx].values
            .split(',')
            .map((v) => v.trim())
            .filter((v) => v && v.toUpperCase() !== upperSize);
          if (nextValues.length === 0) {
            const filtered = prev.filter((_, i) => i !== idx);
            return filtered.length > 0 ? filtered : [{ name: '', values: '' }];
          }
          return prev.map((item, i) =>
            i === idx ? { ...item, values: nextValues.join(', ') } : item
          );
        });
        return;
      }

      const prefix =
        (formData.name || 'PROD')
          .substring(0, 3)
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, '') || 'PROD';

      setVariants((prev) => [
        ...prev,
        {
          id: null,
          sku: `${prefix}-${upperSize}-${prev.length + 1}`,
          price: formData.price || '0',
          stock: '0',
          attributes: { talla: size }
        }
      ]);

      setFormAttributes((prev) => {
        const idx = prev.findIndex((a) => a.name.toLowerCase().trim() === 'talla');
        if (idx !== -1) {
          const current = prev[idx].values
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean);
          if (!current.some((v) => v.toUpperCase() === upperSize)) {
            current.push(size);
          }
          return prev.map((item, i) =>
            i === idx ? { ...item, values: current.join(', ') } : item
          );
        }
        if (prev.length === 1 && !prev[0].name.trim()) {
          return [{ name: 'talla', values: size }];
        }
        return [...prev, { name: 'talla', values: size }];
      });
    },
    [formData.name, formData.price]
  );

  const handleSizeStockChange = useCallback((size, stock) => {
    const upperSize = size.toUpperCase();
    setVariants((prev) =>
      prev.map((v) =>
        v.attributes?.talla && v.attributes.talla.toUpperCase() === upperSize
          ? { ...v, stock }
          : v
      )
    );
  }, []);

  const handleAddAttributeRow = useCallback(() => {
    setFormAttributes((prev) => [...prev, { name: '', values: '' }]);
  }, []);

  const handleRemoveAttributeRow = useCallback((idx) => {
    setFormAttributes((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      return next.length > 0 ? next : [{ name: '', values: '' }];
    });
  }, []);

  const handleAttributeRowChange = useCallback((idx, field, value) => {
    setFormAttributes((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  }, []);

  const handleGenerateVariants = useCallback(() => {
    const combinations = generateCartesian(formAttributes);
    if (combinations.length === 0) {
      showError('Define al menos un atributo con valores separados por coma.');
      return;
    }

    const prefix =
      (formData.name || 'PROD')
        .substring(0, 3)
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '') || 'PROD';

    setVariants((prev) => {
      const next = combinations.map((combo, idx) => {
        const comboKeyStr = JSON.stringify(combo);
        const existing = prev.find((v) => JSON.stringify(v.attributes) === comboKeyStr);
        return {
          id: existing?.id || null,
          sku:
            existing?.sku ||
            `${prefix}-${Object.values(combo)
              .join('-')
              .toUpperCase()
              .replace(/[^A-Z0-9-]/g, '')}-${Date.now() + idx}`,
          price: existing?.price || formData.price || '0',
          stock: existing?.stock || formData.stock || '0',
          attributes: combo
        };
      });
      return next;
    });

    success(`Se generaron ${combinations.length} variantes.`);
  }, [formAttributes, formData.name, formData.price, formData.stock, showError, success]);

  const handleAddManualVariant = useCallback(() => {
    const attrObj = {};
    formAttributes.forEach((a) => {
      if (a.name.trim()) attrObj[a.name.toLowerCase().trim()] = '';
    });
    setVariants((prev) => [
      ...prev,
      {
        sku: `SKU-${Date.now()}-${prev.length}`,
        price: formData.price || '0',
        stock: formData.stock || '0',
        attributes: attrObj
      }
    ]);
  }, [formAttributes, formData.price, formData.stock]);

  const handleVariantChange = useCallback((index, field, value) => {
    setVariants((prev) => prev.map((v, i) => (i === index ? { ...v, [field]: value } : v)));
  }, []);

  const handleRemoveVariant = useCallback((index) => {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (submitting) return;
      setSubmitError(null);

      if (!formData.event_id) {
        const msg = 'Selecciona un evento para asignar este producto.';
        setSubmitError(msg);
        showError(msg);
        return;
      }

      const selectedEvent = myEvents.find((ev) => String(ev.id) === String(formData.event_id));
      if (!hasGlobalEnabled && !selectedEvent?.merch_enabled) {
        const msg = 'La herramienta de mercancía no está habilitada para este evento.';
        setSubmitError(msg);
        showError(msg);
        return;
      }

      if (!formData.delivery_pickup && !formData.delivery_home) {
        const msg = 'Activa al menos un método de entrega para los asistentes.';
        setSubmitError(msg);
        showError(msg);
        return;
      }

      setSubmitting(true);
      try {
        const basePayload = buildMerchPayload({ formData, formAttributes, variants });
        const payload = publishImmediately
          ? { ...basePayload, admin_status: 'approved', status: 'published' }
          : basePayload;
        if (isEditing) {
          await merchService.updateMerchandise(editingItem.id, payload);
          success('Mercancía actualizada con éxito');
        } else {
          await merchService.createMerchandise(payload);
          success(
            publishImmediately
              ? 'Producto oficial creado y publicado'
              : 'Mercancía registrada y enviada a revisión'
          );
        }
        if (onSaved) await onSaved();
        if (onClose) onClose();
      } catch (err) {
        const msg =
          err?.data?.detail ||
          err?.response?.data?.detail ||
          err?.message ||
          (isEditing ? 'Error al actualizar mercancía' : 'Error al crear mercancía');
        setSubmitError(typeof msg === 'string' ? msg : 'No se pudo guardar el producto.');
        showError(isEditing ? 'Error al actualizar mercancía' : 'Error al crear mercancía');
      } finally {
        setSubmitting(false);
      }
    },
    [
      submitting,
      formData,
      formAttributes,
      variants,
      myEvents,
      hasGlobalEnabled,
      publishImmediately,
      isEditing,
      editingItem,
      onSaved,
      onClose,
      success,
      showError
    ]
  );

  return {
    formData,
    formAttributes,
    variants,
    uploadType,
    setUploadType,
    urlDraft,
    setUrlDraft,
    uploading,
    submitting,
    submitError,
    isEditing,
    allowedEvents,
    selectedEventName,
    previewSummary,
    updateField,
    uploadImageFile,
    handleFileInputChange,
    handleAddImageUrl,
    handleRemoveImage,
    handleSizeToggle,
    handleSizeStockChange,
    handleAddAttributeRow,
    handleRemoveAttributeRow,
    handleAttributeRowChange,
    handleGenerateVariants,
    handleAddManualVariant,
    handleVariantChange,
    handleRemoveVariant,
    handleSubmit
  };
};

