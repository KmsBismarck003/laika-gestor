import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import api, { venueAPI } from '../../../services/api';
import { b2bAPI } from '../../../services/b2bService';
import { useNotification } from '../../../context/NotificationContext';
import { useAuth } from '../../../context/AuthContext';
import {
  INITIAL_EVENT_FORM,
  normalizeEventToForm,
  normalizeEventFunctions,
  resolveAndValidateEventForm,
  buildHomePreviewEvent,
  parseGalleryUrls,
  serializeGalleryUrls,
  extractRoomMapSummary,
} from '../utils/eventFormUtils';

export default function useManagerEventForm({ event = null, onSuccess }) {
  const location = useLocation();
  const { success, error, warning } = useNotification();
  const { user } = useAuth();

  const [activeContract, setActiveContract] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadingSeatMap, setUploadingSeatMap] = useState(false);
  const [venues, setVenues] = useState([]);
  const [roomsByVenue, setRoomsByVenue] = useState({});
  const [roomMapsById, setRoomMapsById] = useState({});
  const [loadingRoomMap, setLoadingRoomMap] = useState(false);

  const hasAdvancedPackage = useMemo(() => {
    const role = (user?.role || '').toLowerCase();
    return (
      role === 'admin' ||
      role === 'manager' ||
      role === 'gestor' ||
      Boolean(activeContract?.seatingMapEnabled) ||
      Boolean(activeContract?.seating_map_enabled) ||
      user?.package === 'Avanzado' ||
      user?.package_name === 'Avanzado' ||
      user?.manager_package?.name === 'Avanzado'
    );
  }, [user, activeContract]);

  const userToggledSeatingRef = useRef(false);

  const [formData, setFormData] = useState(() => normalizeEventToForm(event));
  const [functions, setFunctions] = useState(() => normalizeEventFunctions(event));
  const [newFunction, setNewFunction] = useState({ date: '', time: '', venue_id: '', room_id: '' });
  const [rules, setRules] = useState(() => (Array.isArray(event?.rules) ? event.rules : []));
  const [newRule, setNewRule] = useState({ title: '', description: '', icon: 'info' });
  const [showAdvanced, setShowAdvanced] = useState(false);

  const draftKey =
    event && event.id ? `laika_event_draft_edit_${event.id}` : 'laika_event_draft_new';

  const [hasDraft, setHasDraft] = useState(false);
  const [draftInfo, setDraftInfo] = useState(null);

  const loadRoomsForVenue = useCallback(async (venueId) => {
    if (!venueId) return [];
    try {
      const data = await venueAPI.getRooms(venueId);
      const list = Array.isArray(data) ? data : [];
      setRoomsByVenue((prev) => ({ ...prev, [String(venueId)]: list }));
      return list;
    } catch (err) {
      console.error('Error loading rooms:', err);
      setRoomsByVenue((prev) => ({ ...prev, [String(venueId)]: [] }));
      return [];
    }
  }, []);

  // Recuperar borrador existente
  useEffect(() => {
    const saved = localStorage.getItem(draftKey);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (
        parsed &&
        (parsed.formData?.name ||
          parsed.formData?.description ||
          parsed.formData?.venue_id ||
          parsed.functions?.length > 0)
      ) {
        setDraftInfo(parsed);
        setHasDraft(true);
      }
    } catch (err) {
      console.warn('Error reading event draft:', err);
    }
  }, [draftKey]);

  // Auto-guardado de borrador (debounce 800ms)
  useEffect(() => {
    if (
      !formData.name &&
      !formData.description &&
      Number(formData.price) === 0 &&
      functions.length === 0
    ) {
      return undefined;
    }
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(
          draftKey,
          JSON.stringify({ formData, functions, rules, showAdvanced })
        );
      } catch {
        /* ignore quota errors */
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [formData, functions, rules, showAdvanced, draftKey]);

  // Cargar contrato B2B activo del gestor
  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    const loadContract = async () => {
      try {
        const list = await b2bAPI.getContractsByManager(user.id);
        if (!active) return;
        const contracts = Array.isArray(list) ? list : (list?.contracts || list?.data || []);
        const found = contracts.find((c) => c.status === 'ACTIVE') || contracts[0] || null;
        if (found) {
          setActiveContract(found);
          if (!event) {
            setFormData((prev) => ({
              ...prev,
              contract_id: found.id,
              ads_enabled: Boolean(found.adsEnabled),
              max_ads: found.maxAdsPerEvent || 5,
              merch_enabled: Boolean(found.merchEnabled),
              metrics_enabled: Boolean(found.metricsEnabled),
              use_seating_map: Boolean(found.seatingMapEnabled && prev.room_id),
            }));
          }
        }
      } catch (err) {
        console.warn('No se pudo cargar el contrato del gestor:', err);
      }
    };
    loadContract();
    return () => {
      active = false;
    };
  }, [user, event]);

  // Cargar recintos activos
  useEffect(() => {
    if (!user) return;
    let active = true;

    const loadVenues = async () => {
      try {
        const params = { status_filter: 'active' };
        const role = user?.role?.toLowerCase();
        if (role === 'gestor' || role === 'manager') {
          params.manager_id = user.id;
        }
        const data = await venueAPI.getAll(params);
        if (!active) return;

        const venueList = Array.isArray(data) ? data : [];
        setVenues(venueList);

        const queryParams = new URLSearchParams(location.search);
        const urlVenueId = queryParams.get('venue_id');

        if (urlVenueId && !event) {
          const v = venueList.find((item) => String(item.id) === String(urlVenueId));
          if (v) {
            setFormData((prev) => ({
              ...prev,
              venue_id: String(v.id),
              venue: v.name,
              location: v.city || prev.location,
              total_tickets: v.capacity || prev.total_tickets,
              available_tickets: v.capacity || prev.available_tickets,
              map_url: v.google_maps_url || '',
              seat_map_url: v.seat_map_url || '',
            }));
            setNewFunction((prev) => ({ ...prev, venue_id: String(v.id) }));
            loadRoomsForVenue(v.id);
            return;
          }
        }

        if (venueList.length === 1 && !event) {
          const v = venueList[0];
          setFormData((prev) => {
            if (prev.venue_id) return prev;
            return {
              ...prev,
              venue_id: String(v.id),
              venue: v.name,
              location: v.city || prev.location,
              total_tickets: v.capacity || prev.total_tickets,
              available_tickets: v.capacity || prev.available_tickets,
              map_url: v.google_maps_url || '',
              seat_map_url: v.seat_map_url || '',
            };
          });
          setNewFunction((prev) => (prev.venue_id ? prev : { ...prev, venue_id: String(v.id) }));
          loadRoomsForVenue(v.id);
        }
      } catch (err) {
        console.error('Error loading venues:', err);
      }
    };

    loadVenues();
    return () => {
      active = false;
    };
  }, [user, event, location.search, loadRoomsForVenue]);

  // Sincronizar al editar
  useEffect(() => {
    if (!event) return;
    setFormData(normalizeEventToForm(event));
    const normalizedFns = normalizeEventFunctions(event);
    setFunctions(normalizedFns);
    setRules(Array.isArray(event.rules) ? event.rules : []);

    const venueIdsToLoad = new Set();
    if (event.venue_id) {
      venueIdsToLoad.add(String(event.venue_id));
      setNewFunction((prev) => ({ ...prev, venue_id: String(event.venue_id) }));
    }
    normalizedFns.forEach((f) => {
      if (f.venue_id) venueIdsToLoad.add(String(f.venue_id));
    });
    venueIdsToLoad.forEach((vId) => loadRoomsForVenue(vId));
  }, [event, loadRoomsForVenue]);

  const primaryRooms = useMemo(
    () => (formData.venue_id ? roomsByVenue[String(formData.venue_id)] || [] : []),
    [formData.venue_id, roomsByVenue]
  );

  // Cargar mapa de la sala seleccionada (con caché por room_id)
  useEffect(() => {
    const roomId = formData.room_id ? String(formData.room_id) : '';
    if (!roomId) {
      setLoadingRoomMap(false);
      return undefined;
    }
    if (Object.prototype.hasOwnProperty.call(roomMapsById, roomId)) {
      setLoadingRoomMap(false);
      return undefined;
    }

    let active = true;
    setLoadingRoomMap(true);
    venueAPI
      .getRoomMap(roomId)
      .then((res) => {
        if (!active) return;
        const summary = extractRoomMapSummary(res);
        setRoomMapsById((prev) => ({ ...prev, [roomId]: summary }));
        if (!userToggledSeatingRef.current && summary.hasMap && hasAdvancedPackage) {
          setFormData((prev) =>
            String(prev.room_id) === roomId ? { ...prev, use_seating_map: true } : prev
          );
        }
      })
      .catch(() => {
        if (!active) return;
        setRoomMapsById((prev) => ({ ...prev, [roomId]: extractRoomMapSummary(null) }));
      })
      .finally(() => {
        if (active) setLoadingRoomMap(false);
      });

    return () => {
      active = false;
    };
  }, [formData.room_id, roomMapsById, hasAdvancedPackage]);

  const selectedRoomMap = useMemo(() => {
    const roomId = formData.room_id ? String(formData.room_id) : '';
    return roomId ? roomMapsById[roomId] || null : null;
  }, [formData.room_id, roomMapsById]);

  const functionVenueRooms = useMemo(() => {
    const targetVenue = newFunction.venue_id || formData.venue_id;
    return targetVenue ? roomsByVenue[String(targetVenue)] || [] : [];
  }, [newFunction.venue_id, formData.venue_id, roomsByVenue]);

  const handleRestoreDraft = useCallback(() => {
    if (draftInfo) {
      if (draftInfo.formData) {
        setFormData({ ...INITIAL_EVENT_FORM, ...draftInfo.formData });
        if (draftInfo.formData.venue_id) {
          loadRoomsForVenue(draftInfo.formData.venue_id);
          setNewFunction((prev) => ({
            ...prev,
            venue_id: String(draftInfo.formData.venue_id),
          }));
        }
      }
      if (Array.isArray(draftInfo.functions)) setFunctions(draftInfo.functions);
      if (Array.isArray(draftInfo.rules)) setRules(draftInfo.rules);
      if (draftInfo.showAdvanced) setShowAdvanced(true);
      success('Borrador recuperado correctamente');
    }
    setHasDraft(false);
  }, [draftInfo, loadRoomsForVenue, success]);

  const handleDiscardDraft = useCallback(() => {
    localStorage.removeItem(draftKey);
    setHasDraft(false);
    setDraftInfo(null);
    success('Borrador descartado');
  }, [draftKey, success]);

  const handleChange = useCallback(
    (e) => {
      const { name, value, type, checked } = e.target;
      const val = type === 'checkbox' ? checked : value;

      if (name === 'use_seating_map') {
        userToggledSeatingRef.current = true;
      }

      setFormData((prev) => {
        const next = { ...prev, [name]: val };
        if (name === 'room_id') {
          userToggledSeatingRef.current = false;
          if (!val) {
            next.use_seating_map = false;
          } else {
            const selectedRoom = primaryRooms.find((r) => String(r.id) === String(val));
            if (selectedRoom?.capacity) {
              next.total_tickets = selectedRoom.capacity;
            }
            const cachedMap = roomMapsById[String(val)];
            if (cachedMap?.hasMap && hasAdvancedPackage) {
              next.use_seating_map = true;
            }
          }
        }
        return next;
      });
    },
    [primaryRooms, roomMapsById, hasAdvancedPackage]
  );

  const handleVenueChange = useCallback(
    (e) => {
      const venueId = e.target.value;
      const selected = venues.find((v) => String(v.id) === String(venueId));

      if (selected) {
        setFormData((prev) => ({
          ...prev,
          venue_id: String(venueId),
          room_id: '',
          use_seating_map: false,
          venue: selected.name,
          location: selected.city || prev.location,
          total_tickets: selected.capacity || prev.total_tickets,
          map_url: selected.google_maps_url || '',
          seat_map_url: selected.seat_map_url || '',
        }));
        loadRoomsForVenue(venueId);
        setNewFunction((prev) => ({ ...prev, venue_id: String(venueId), room_id: '' }));
      } else {
        setFormData((prev) => ({
          ...prev,
          venue_id: '',
          room_id: '',
          use_seating_map: false,
          venue: '',
          location: '',
        }));
      }
    },
    [venues, loadRoomsForVenue]
  );

  const handleFunctionVenueChange = useCallback(
    (venueId) => {
      setNewFunction((prev) => ({ ...prev, venue_id: venueId, room_id: '' }));
      if (venueId && !roomsByVenue[String(venueId)]) {
        loadRoomsForVenue(venueId);
      }
    },
    [roomsByVenue, loadRoomsForVenue]
  );

  const handleAddFunction = useCallback(() => {
    const resolvedVenue = newFunction.venue_id || formData.venue_id;
    if (!newFunction.date || !newFunction.time || !resolvedVenue) {
      warning('Completa fecha, hora y recinto para agregar una función.');
      return;
    }

    setFunctions((prev) => [
      ...prev,
      {
        date: newFunction.date,
        time: newFunction.time,
        venue_id: String(resolvedVenue),
        room_id: newFunction.room_id || '',
        tempId: Date.now(),
      },
    ]);
    setNewFunction((prev) => ({
      ...prev,
      date: '',
      time: '',
      venue_id: String(resolvedVenue),
      room_id: '',
    }));
  }, [newFunction, formData.venue_id, warning]);

  const handleRemoveFunction = useCallback((index) => {
    setFunctions((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleAddRule = useCallback(() => {
    const title = newRule.title.trim();
    if (!title) {
      warning('Escribe un título para la regla de acceso.');
      return;
    }
    setRules((prev) => [
      ...prev,
      { title, description: newRule.description.trim(), icon: newRule.icon || 'info' },
    ]);
    setNewRule({ title: '', description: '', icon: 'info' });
  }, [newRule, warning]);

  const handleRemoveRule = useCallback((index) => {
    setRules((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleImageUpload = useCallback(
    async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (file.size > 10 * 1024 * 1024) {
        error('La imagen supera el límite de 10 MB.');
        return;
      }

      setUploading(true);
      try {
        const res = await api.manager.uploadImage(file);
        if (!res?.url) throw new Error('Respuesta sin URL de imagen');
        setFormData((prev) => ({ ...prev, image_url: res.url }));
        success('Portada subida correctamente');
      } catch (err) {
        console.error(err);
        error(err?.message || 'Error al subir la imagen del evento.');
      } finally {
        setUploading(false);
        e.target.value = '';
      }
    },
    [success, error]
  );

  const handleClearCoverImage = useCallback(() => {
    setFormData((prev) => ({ ...prev, image_url: '' }));
  }, []);

  const galleryImages = useMemo(
    () => parseGalleryUrls(formData.gallery_urls),
    [formData.gallery_urls]
  );

  const handleGalleryUpload = useCallback(
    async (e) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;

      const validFiles = files.filter((f) => f.size <= 10 * 1024 * 1024);
      if (validFiles.length < files.length) {
        warning('Se omitieron archivos que superan el límite de 10 MB.');
      }
      if (validFiles.length === 0) {
        e.target.value = '';
        return;
      }

      setUploadingGallery(true);
      const uploadedUrls = [];
      let failedCount = 0;

      try {
        for (const file of validFiles) {
          try {
            const res = await api.manager.uploadImage(file);
            if (res?.url) uploadedUrls.push(res.url);
            else failedCount++;
          } catch (err) {
            console.error('Error uploading gallery image:', err);
            failedCount++;
          }
        }

        if (uploadedUrls.length > 0) {
          setFormData((prev) => {
            const current = parseGalleryUrls(prev.gallery_urls);
            return { ...prev, gallery_urls: serializeGalleryUrls([...current, ...uploadedUrls]) };
          });
          success(
            uploadedUrls.length === 1
              ? '1 imagen agregada al carrusel'
              : `${uploadedUrls.length} imágenes agregadas al carrusel`
          );
        }
        if (failedCount > 0) {
          error(`No se pudieron subir ${failedCount} imagen(es) de la galería.`);
        }
      } finally {
        setUploadingGallery(false);
        e.target.value = '';
      }
    },
    [success, warning, error]
  );

  const handleAddGalleryUrl = useCallback(
    (rawUrl) => {
      const clean = String(rawUrl || '').trim();
      if (!clean) return;
      setFormData((prev) => {
        const current = parseGalleryUrls(prev.gallery_urls);
        return { ...prev, gallery_urls: serializeGalleryUrls([...current, clean]) };
      });
    },
    []
  );

  const handleRemoveGalleryImage = useCallback((index) => {
    setFormData((prev) => {
      const current = parseGalleryUrls(prev.gallery_urls);
      const next = current.filter((_, i) => i !== index);
      return { ...prev, gallery_urls: serializeGalleryUrls(next) };
    });
  }, []);

  const handleMoveGalleryImage = useCallback((index, direction) => {
    setFormData((prev) => {
      const current = parseGalleryUrls(prev.gallery_urls);
      const target = index + direction;
      if (target < 0 || target >= current.length) return prev;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, gallery_urls: serializeGalleryUrls(next) };
    });
  }, []);

  const handleSeatMapUpload = useCallback(
    async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (file.size > 10 * 1024 * 1024) {
        error('La imagen del mapa supera el límite de 10 MB.');
        return;
      }

      setUploadingSeatMap(true);
      try {
        const res = await api.manager.uploadImage(file);
        if (!res?.url) throw new Error('Respuesta sin URL de imagen');
        setFormData((prev) => ({ ...prev, seat_map_url: res.url }));
        success('Imagen del mapa de zonas subida correctamente');
      } catch (err) {
        console.error(err);
        error(err?.message || 'Error al subir la imagen del mapa de zonas.');
      } finally {
        setUploadingSeatMap(false);
        e.target.value = '';
      }
    },
    [success, error]
  );

  const handleClearSeatMap = useCallback(() => {
    setFormData((prev) => ({ ...prev, seat_map_url: '' }));
  }, []);

  const handlePresaleChange = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      if (e?.preventDefault) e.preventDefault();

      const validation = resolveAndValidateEventForm({
        formData,
        functions,
        newFunction,
        rules,
        newRule,
        hasAdvancedPackage,
        isEditing: Boolean(event && event.id),
        activeContractId: activeContract?.id || null,
      });

      if (!validation.valid) {
        warning(validation.error);
        return;
      }

      setLoading(true);
      try {
        let result;
        if (event && event.id) {
          result = await api.manager.updateEvent(event.id, validation.payload);
          success('Evento actualizado con éxito');
        } else {
          result = await api.manager.createEvent(validation.payload);
          success('Evento creado exitosamente');
        }

        localStorage.removeItem(draftKey);
        if (onSuccess) onSuccess(result);
      } catch (err) {
        console.error('Error saving event:', err);
        const detail = err?.response?.data?.detail;
        const msg = Array.isArray(detail)
          ? detail.map((d) => d.msg).join(', ')
          : detail || err?.message || 'Error inesperado';
        error(`No se pudo guardar el evento: ${msg}`);
      } finally {
        setLoading(false);
      }
    },
    [
      formData,
      functions,
      newFunction,
      rules,
      newRule,
      hasAdvancedPackage,
      event,
      activeContract,
      draftKey,
      onSuccess,
      warning,
      success,
      error,
    ]
  );

  const getVenueName = useCallback(
    (id) => venues.find((v) => String(v.id) === String(id))?.name || 'Recinto asignado',
    [venues]
  );

  const getRoomName = useCallback(
    (roomId, venueId) => {
      if (!roomId) return 'General';
      const venueRooms = venueId ? roomsByVenue[String(venueId)] || [] : primaryRooms;
      const found = venueRooms.find((r) => String(r.id) === String(roomId));
      return found?.name || `Sala #${roomId}`;
    },
    [roomsByVenue, primaryRooms]
  );

  const previewEvent = useMemo(
    () => buildHomePreviewEvent(formData, functions, newFunction),
    [formData, functions, newFunction]
  );

  return {
    formData,
    venues,
    primaryRooms,
    selectedRoomMap,
    loadingRoomMap,
    functionVenueRooms,
    functions,
    newFunction,
    setNewFunction,
    rules,
    newRule,
    setNewRule,
    showAdvanced,
    setShowAdvanced,
    hasAdvancedPackage,
    hasDraft,
    loading,
    uploading,
    uploadingGallery,
    uploadingSeatMap,
    galleryImages,
    previewEvent,
    handleRestoreDraft,
    handleDiscardDraft,
    handleChange,
    handleVenueChange,
    handleFunctionVenueChange,
    handleAddFunction,
    handleRemoveFunction,
    handleAddRule,
    handleRemoveRule,
    handleImageUpload,
    handleClearCoverImage,
    handleGalleryUpload,
    handleAddGalleryUrl,
    handleRemoveGalleryImage,
    handleMoveGalleryImage,
    handleSeatMapUpload,
    handleClearSeatMap,
    handlePresaleChange,
    handleSubmit,
    getVenueName,
    getRoomName,
  };
}

