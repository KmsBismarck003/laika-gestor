import React, { useState } from 'react';
import {
  Tag,
  DollarSign,
  UploadCloud,
  Link as LinkIcon,
  Layers,
  Plus,
  X,
  Trash2,
  Sparkles,
  Check,
  ChevronDown,
  Truck,
  Store,
  SlidersHorizontal
} from 'lucide-react';
import { getImageUrl } from '../../../../utils/imageUtils';
import { QUICK_CATEGORIES, QUICK_SIZES, parseImageList } from '../../utils/merchFormUtils';
import styles from './MerchProductModal.module.css';

export const BasicProductSection = ({
  formData,
  allowedEvents,
  lockedEventId = null,
  onUpdateField
}) => (
  <section id="merch-sec-basic" className={styles.sectionCard}>
    <div className={styles.sectionHeader}>
      <div className={styles.sectionTitleGroup}>
        <span className={styles.sectionIcon}>
          <Tag size={17} />
        </span>
        <div>
          <h3 className={styles.sectionTitle}>Información del producto</h3>
          <p className={styles.sectionSubtitle}>Evento asignado, identidad comercial y categoría.</p>
        </div>
      </div>
    </div>

    <div className={styles.grid2}>
      <div className={`${styles.field} ${styles.spanFull}`}>
        <label className={styles.label} htmlFor="mp-event">
          Asignar a evento <span className={styles.requiredMark}>*</span>
        </label>
        <div className={styles.selectBox}>
          <select
            id="mp-event"
            className={styles.selectControl}
            value={formData.event_id}
            onChange={(e) => onUpdateField('event_id', e.target.value)}
            disabled={Boolean(lockedEventId)}
            required
          >
            <option value="">Seleccionar evento...</option>
            {allowedEvents.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.name}
              </option>
            ))}
          </select>
          <span className={styles.selectArrow}>
            <ChevronDown size={15} />
          </span>
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="mp-name">
          Nombre del producto <span className={styles.requiredMark}>*</span>
        </label>
        <input
          id="mp-name"
          type="text"
          className={styles.control}
          value={formData.name}
          onChange={(e) => onUpdateField('name', e.target.value)}
          placeholder="Ej. Sudadera Oficial Afterlife"
          required
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="mp-category">
          Categoría <span className={styles.requiredMark}>*</span>
        </label>
        <input
          id="mp-category"
          type="text"
          className={styles.control}
          value={formData.category}
          onChange={(e) => onUpdateField('category', e.target.value)}
          placeholder="Ej. Ropa, Souvenirs..."
          required
        />
      </div>

      <div className={`${styles.field} ${styles.spanFull}`}>
        <div className={styles.chipsRow} role="group" aria-label="Categorías sugeridas">
          {QUICK_CATEGORIES.map((cat) => {
            const active = formData.category === cat;
            return (
              <button
                key={cat}
                type="button"
                className={`${styles.chipBtn} ${active ? styles.chipBtnActive : ''}`}
                onClick={() => onUpdateField('category', cat)}
              >
                {active && <Check size={13} />}
                <span>{cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={`${styles.field} ${styles.spanFull}`}>
        <label className={styles.label} htmlFor="mp-desc">
          Descripción del artículo <span className={styles.requiredMark}>*</span>
        </label>
        <textarea
          id="mp-desc"
          rows={3}
          className={styles.textareaControl}
          value={formData.description}
          onChange={(e) => onUpdateField('description', e.target.value)}
          placeholder="Describe material, acabados, recomendaciones de cuidado..."
          required
        />
      </div>
    </div>
  </section>
);

export const PricingDeliverySection = ({ formData, hasVariants, onUpdateField }) => (
  <section id="merch-sec-pricing" className={styles.sectionCard}>
    <div className={styles.sectionHeader}>
      <div className={styles.sectionTitleGroup}>
        <span className={styles.sectionIcon}>
          <DollarSign size={17} />
        </span>
        <div>
          <h3 className={styles.sectionTitle}>Precio, inventario base y entrega</h3>
          <p className={styles.sectionSubtitle}>Tarifa inicial, límites de compra y modalidades de entrega.</p>
        </div>
      </div>
    </div>

    <div className={styles.grid3}>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="mp-price">
          Precio base ($ MXN) {!hasVariants && <span className={styles.requiredMark}>*</span>}
        </label>
        <input
          id="mp-price"
          type="number"
          min="0"
          step="0.01"
          className={styles.control}
          value={formData.price}
          onChange={(e) => onUpdateField('price', e.target.value)}
          placeholder="0.00"
          required={!hasVariants}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="mp-stock">
          Stock base {!hasVariants && <span className={styles.requiredMark}>*</span>}
        </label>
        <input
          id="mp-stock"
          type="number"
          min="0"
          className={styles.control}
          value={formData.stock}
          onChange={(e) => onUpdateField('stock', e.target.value)}
          placeholder="0"
          required={!hasVariants}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="mp-max-person">
          Límite por asistente
        </label>
        <input
          id="mp-max-person"
          type="number"
          min="1"
          className={styles.control}
          value={formData.max_per_person}
          onChange={(e) => onUpdateField('max_per_person', e.target.value)}
        />
      </div>
    </div>

    <div className={styles.field}>
      <span className={styles.label}>Métodos de entrega</span>
      <div className={styles.deliveryGrid}>
        <button
          type="button"
          className={`${styles.toggleCard} ${formData.delivery_pickup ? styles.toggleCardActive : ''}`}
          onClick={() => onUpdateField('delivery_pickup', !formData.delivery_pickup)}
          aria-pressed={Boolean(formData.delivery_pickup)}
        >
          <span className={styles.customCheck}>
            {formData.delivery_pickup && <Check size={14} strokeWidth={3} />}
          </span>
          <Store size={17} />
          <span className={styles.toggleCopy}>
            <span className={styles.toggleTitle}>Punto de recogida</span>
            <span className={styles.toggleHint}>Entrega en stand del evento</span>
          </span>
        </button>

        <button
          type="button"
          className={`${styles.toggleCard} ${formData.delivery_home ? styles.toggleCardActive : ''}`}
          onClick={() => onUpdateField('delivery_home', !formData.delivery_home)}
          aria-pressed={Boolean(formData.delivery_home)}
        >
          <span className={styles.customCheck}>
            {formData.delivery_home && <Check size={14} strokeWidth={3} />}
          </span>
          <Truck size={17} />
          <span className={styles.toggleCopy}>
            <span className={styles.toggleTitle}>Envío a domicilio</span>
            <span className={styles.toggleHint}>Paquetería directa al comprador</span>
          </span>
        </button>
      </div>
    </div>
  </section>
);

export const MediaUploadSection = ({
  formData,
  uploadType,
  onUploadTypeChange,
  urlDraft,
  onUrlDraftChange,
  uploading,
  onFileInputChange,
  onDropFile,
  onAddImageUrl,
  onRemoveImage
}) => {
  const [dragging, setDragging] = useState(false);
  const images = parseImageList(formData.image_url);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file && onDropFile) onDropFile(file);
  };

  return (
    <section id="merch-sec-media" className={styles.sectionCard}>
      <div className={styles.sectionHeader}>
        <div className={styles.sectionTitleGroup}>
          <span className={styles.sectionIcon}>
            <UploadCloud size={17} />
          </span>
          <div>
            <h3 className={styles.sectionTitle}>Fotografías del producto</h3>
            <p className={styles.sectionSubtitle}>La primera imagen se usará como portada principal.</p>
          </div>
        </div>

        <div className={styles.segmentedTabs} role="tablist" aria-label="Origen de imagen">
          <button
            type="button"
            role="tab"
            aria-selected={uploadType === 'file'}
            className={`${styles.segTabBtn} ${uploadType === 'file' ? styles.segTabBtnActive : ''}`}
            onClick={() => onUploadTypeChange('file')}
          >
            <UploadCloud size={14} />
            <span>Subir archivo</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={uploadType === 'url'}
            className={`${styles.segTabBtn} ${uploadType === 'url' ? styles.segTabBtnActive : ''}`}
            onClick={() => onUploadTypeChange('url')}
          >
            <LinkIcon size={14} />
            <span>Enlace URL</span>
          </button>
        </div>
      </div>

      {uploadType === 'file' ? (
        <label
          htmlFor="merch-modal-file-input"
          className={`${styles.dropzone} ${dragging ? styles.dropzoneDragging : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <input
            id="merch-modal-file-input"
            type="file"
            accept="image/*"
            onChange={onFileInputChange}
            disabled={uploading}
            className={styles.srOnlyInput}
          />
          <span className={styles.dropzoneIconWrap}>
            <UploadCloud size={22} />
          </span>
          <span className={styles.dropzoneTitle}>
            {uploading ? 'Subiendo imagen al servidor...' : 'Haz clic o arrastra una fotografía aquí'}
          </span>
          <span className={styles.dropzoneHint}>PNG, JPG o WEBP recomendados (máximo 5 MB)</span>
        </label>
      ) : (
        <div className={styles.urlRow}>
          <input
            type="url"
            className={styles.control}
            value={urlDraft}
            onChange={(e) => onUrlDraftChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onAddImageUrl();
              }
            }}
            placeholder="https://ejemplo.com/producto.jpg"
          />
          <button
            type="button"
            className={`${styles.inlineActionBtn} ${styles.inlineActionAccent}`}
            onClick={onAddImageUrl}
          >
            <Plus size={15} />
            <span>Añadir</span>
          </button>
        </div>
      )}

      {images.length > 0 && (
        <div className={styles.thumbsGrid}>
          {images.map((url, idx) => (
            <div key={`${url}-${idx}`} className={styles.thumbItem}>
              <img src={getImageUrl(url)} alt={`Vista previa ${idx + 1}`} />
              {idx === 0 && <span className={styles.thumbCoverTag}>Portada</span>}
              <button
                type="button"
                className={styles.thumbRemoveBtn}
                onClick={() => onRemoveImage(idx)}
                title="Eliminar imagen"
                aria-label={`Eliminar imagen ${idx + 1}`}
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export const SizesAndVariantsSection = ({
  formAttributes,
  variants,
  onSizeToggle,
  onSizeStockChange,
  onAddAttributeRow,
  onRemoveAttributeRow,
  onAttributeRowChange,
  onGenerateVariants,
  onAddManualVariant,
  onVariantChange,
  onRemoveVariant
}) => (
  <>
    {/* Asistente rápido de tallas */}
    <section id="merch-sec-sizes" className={styles.sectionCard}>
      <div className={styles.sectionHeader}>
        <div className={styles.sectionTitleGroup}>
          <span className={styles.sectionIcon}>
            <Layers size={17} />
          </span>
          <div>
            <h3 className={styles.sectionTitle}>Asistente rápido de tallas</h3>
            <p className={styles.sectionSubtitle}>
              Activa tallas y asigna stock inmediato para prendas oficiales.
            </p>
          </div>
        </div>
      </div>

      <div className={styles.sizesGrid}>
        {QUICK_SIZES.map((size) => {
          const matchedVar = variants.find(
            (v) => v.attributes?.talla && v.attributes.talla.toUpperCase() === size
          );
          const isChecked = Boolean(matchedVar);
          return (
            <div
              key={size}
              className={`${styles.sizeTile} ${isChecked ? styles.sizeTileActive : ''}`}
            >
              <button
                type="button"
                className={styles.sizeToggleBtn}
                onClick={() => onSizeToggle(size, !isChecked)}
                aria-pressed={isChecked}
              >
                <span className={styles.customCheck}>
                  {isChecked && <Check size={13} strokeWidth={3} />}
                </span>
                <span>{size}</span>
              </button>

              {isChecked && (
                <div className={styles.sizeStockWrap}>
                  <label className={styles.sizeStockLabel} htmlFor={`size-stock-${size}`}>
                    Stock
                  </label>
                  <input
                    id={`size-stock-${size}`}
                    type="number"
                    min="0"
                    placeholder="0"
                    value={matchedVar.stock}
                    onChange={(e) => onSizeStockChange(size, e.target.value)}
                    required
                    className={styles.sizeStockInput}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>

    {/* Opciones adicionales */}
    <section className={styles.sectionCard}>
      <div className={styles.sectionHeader}>
        <div className={styles.sectionTitleGroup}>
          <span className={styles.sectionIcon}>
            <SlidersHorizontal size={17} />
          </span>
          <div>
            <h3 className={styles.sectionTitle}>Opciones adicionales (Color, Edición, Modelo)</h3>
            <p className={styles.sectionSubtitle}>
              Define atributos extra con valores separados por coma.
            </p>
          </div>
        </div>

        <button type="button" className={styles.inlineActionBtn} onClick={onAddAttributeRow}>
          <Plus size={15} />
          <span>Agregar opción</span>
        </button>
      </div>

      <div className={styles.attrList}>
        {formAttributes.map((attr, idx) => (
          <div key={idx} className={styles.attrRow}>
            <input
              type="text"
              className={styles.control}
              placeholder="Nombre (ej. Color, Material)"
              value={attr.name}
              onChange={(e) => onAttributeRowChange(idx, 'name', e.target.value)}
            />
            <input
              type="text"
              className={styles.control}
              placeholder="Valores separados por coma (ej. Negro, Blanco)"
              value={attr.values}
              onChange={(e) => onAttributeRowChange(idx, 'values', e.target.value)}
            />
            <button
              type="button"
              className={styles.removeIconBtn}
              onClick={() => onRemoveAttributeRow(idx)}
              title="Eliminar atributo"
              aria-label={`Eliminar atributo ${idx + 1}`}
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </section>

    {/* Variantes e inventario */}
    <section className={styles.sectionCard}>
      <div className={styles.sectionHeader}>
        <div className={styles.sectionTitleGroup}>
          <span className={styles.sectionIcon}>
            <Sparkles size={17} />
          </span>
          <div>
            <h3 className={styles.sectionTitle}>Variantes y desglose de inventario</h3>
            <p className={styles.sectionSubtitle}>
              Gestiona SKU, precio y stock individual por combinación.
            </p>
          </div>
        </div>

        <div className={styles.headerBtnGroup}>
          <button
            type="button"
            className={`${styles.inlineActionBtn} ${styles.inlineActionAccent}`}
            onClick={onGenerateVariants}
          >
            <Sparkles size={15} />
            <span>Generar variantes</span>
          </button>
          <button type="button" className={styles.inlineActionBtn} onClick={onAddManualVariant}>
            <Plus size={15} />
            <span>Manual</span>
          </button>
        </div>
      </div>

      {variants.length > 0 ? (
        <div className={styles.tableScroll}>
          <table className={styles.variantsTable}>
            <thead>
              <tr>
                <th>Atributos</th>
                <th>SKU</th>
                <th>Precio ($)</th>
                <th>Stock</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {variants.map((v, idx) => (
                <tr key={idx}>
                  <td>
                    {v.attributes && Object.keys(v.attributes).length > 0 ? (
                      <div className={styles.variantTags}>
                        {Object.entries(v.attributes).map(([key, val]) => (
                          <span key={key} className={styles.variantTag}>
                            {key}: <strong>{val || 'sin definir'}</strong>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span>Estándar</span>
                    )}
                  </td>
                  <td>
                    <input
                      type="text"
                      value={v.sku}
                      onChange={(e) => onVariantChange(idx, 'sku', e.target.value)}
                      className={styles.tableInput}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={v.price}
                      onChange={(e) => onVariantChange(idx, 'price', e.target.value)}
                      className={`${styles.tableInput} ${styles.tableInputNum}`}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      value={v.stock}
                      onChange={(e) => onVariantChange(idx, 'stock', e.target.value)}
                      className={`${styles.tableInput} ${styles.tableInputNum}`}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className={styles.removeIconBtn}
                      onClick={() => onRemoveVariant(idx)}
                      title="Eliminar variante"
                      aria-label={`Eliminar variante ${idx + 1}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={styles.emptyBox}>
          Sin variantes definidas. Se utilizará el precio y stock base configurados arriba.
        </div>
      )}
    </section>
  </>
);

