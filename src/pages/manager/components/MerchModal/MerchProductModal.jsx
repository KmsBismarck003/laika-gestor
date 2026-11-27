import React, { useState, useCallback } from 'react';
import { AlertCircle, Eye, EyeOff, Send, Save, Loader2 } from 'lucide-react';
import { Modal } from '../../../../components';
import { useMerchProductForm } from '../../hooks/useMerchProductForm';
import {
  BasicProductSection,
  PricingDeliverySection,
  MediaUploadSection,
  SizesAndVariantsSection
} from './MerchFormSections';
import MerchLivePreview from './MerchLivePreview';
import styles from './MerchProductModal.module.css';

const FORM_ID = 'manager-merch-product-form';

const SECTION_TABS = [
  { id: 'merch-sec-basic', label: 'Información' },
  { id: 'merch-sec-pricing', label: 'Precio y entrega' },
  { id: 'merch-sec-media', label: 'Fotografías', countType: 'images' },
  { id: 'merch-sec-sizes', label: 'Tallas y variantes', countType: 'variants' }
];

const MerchProductModal = ({
  isOpen,
  onClose,
  editingItem = null,
  myEvents = [],
  lockedEventId = null,
  publishImmediately = false,
  hasGlobalEnabled = true,
  onSaved
}) => {
  const {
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
  } = useMerchProductForm({
    isOpen,
    editingItem,
    myEvents,
    defaultEventId: lockedEventId,
    publishImmediately,
    hasGlobalEnabled,
    onSaved,
    onClose
  });

  const [activeSection, setActiveSection] = useState('merch-sec-basic');
  const [showPreview, setShowPreview] = useState(true);

  const scrollToSection = useCallback((sectionId) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  if (!isOpen) return null;

  const modalFooter = (
    <div className={styles.footerBar}>
      <span className={styles.footerSummary}>
        {previewSummary.images.length} foto(s) · {variants.length} variante(s) ·{' '}
        {previewSummary.totalStock} uds en stock
      </span>
      <div className={styles.footerActions}>
        <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={submitting}>
          Cancelar
        </button>
        <button
          type="submit"
          form={FORM_ID}
          className={styles.submitBtn}
          disabled={submitting || uploading}
        >
          {submitting ? (
            <Loader2 size={16} />
          ) : isEditing ? (
            <Save size={16} />
          ) : (
            <Send size={15} />
          )}
          <span>
            {submitting
              ? 'Guardando...'
              : isEditing
                ? 'Guardar cambios'
                : publishImmediately
                  ? 'Crear y publicar'
                  : 'Enviar a revisión'}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Editar producto oficial' : 'Registrar nuevo producto oficial'}
      size="full"
      className={styles.modalShell}
      footer={modalFooter}
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className={styles.formRoot}>
        <div className={styles.subNav}>
          <nav className={styles.jumpTabs} aria-label="Secciones del producto">
            {SECTION_TABS.map((tab) => {
              const active = activeSection === tab.id;
              const badgeCount =
                tab.countType === 'images'
                  ? previewSummary.images.length
                  : tab.countType === 'variants'
                    ? variants.length
                    : null;

              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`${styles.jumpBtn} ${active ? styles.jumpBtnActive : ''}`}
                  onClick={() => scrollToSection(tab.id)}
                >
                  <span>{tab.label}</span>
                  {badgeCount !== null && badgeCount > 0 && (
                    <span className={styles.jumpBadge}>{badgeCount}</span>
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            className={styles.previewToggleBtn}
            onClick={() => setShowPreview((prev) => !prev)}
          >
            {showPreview ? <EyeOff size={15} /> : <Eye size={15} />}
            <span>{showPreview ? 'Ocultar vista previa' : 'Ver vista previa'}</span>
          </button>
        </div>

        <div
          className={`${styles.splitLayout} ${!showPreview ? styles.splitLayoutSingle : ''}`}
        >
          <div className={styles.formPane}>
            {submitError && (
              <div className={styles.errorBanner} role="alert">
                <AlertCircle size={18} />
                <span>{submitError}</span>
              </div>
            )}

            <BasicProductSection
              formData={formData}
              allowedEvents={allowedEvents}
              lockedEventId={lockedEventId}
              onUpdateField={updateField}
            />

            <PricingDeliverySection
              formData={formData}
              hasVariants={variants.length > 0}
              onUpdateField={updateField}
            />

            <MediaUploadSection
              formData={formData}
              uploadType={uploadType}
              onUploadTypeChange={setUploadType}
              urlDraft={urlDraft}
              onUrlDraftChange={setUrlDraft}
              uploading={uploading}
              onFileInputChange={handleFileInputChange}
              onDropFile={uploadImageFile}
              onAddImageUrl={handleAddImageUrl}
              onRemoveImage={handleRemoveImage}
            />

            <SizesAndVariantsSection
              formAttributes={formAttributes}
              variants={variants}
              onSizeToggle={handleSizeToggle}
              onSizeStockChange={handleSizeStockChange}
              onAddAttributeRow={handleAddAttributeRow}
              onRemoveAttributeRow={handleRemoveAttributeRow}
              onAttributeRowChange={handleAttributeRowChange}
              onGenerateVariants={handleGenerateVariants}
              onAddManualVariant={handleAddManualVariant}
              onVariantChange={handleVariantChange}
              onRemoveVariant={handleRemoveVariant}
            />
          </div>

          {showPreview && (
            <MerchLivePreview
              formData={formData}
              selectedEventName={selectedEventName}
              previewSummary={previewSummary}
            />
          )}
        </div>
      </form>
    </Modal>
  );
};

export default MerchProductModal;

