import React from 'react';
import { ShoppingBag, Calendar, Tag, Store, Truck } from 'lucide-react';
import { getImageUrl } from '../../../../utils/imageUtils';
import styles from './MerchProductModal.module.css';

const MerchLivePreview = ({ formData, selectedEventName, previewSummary }) => {
  const { primaryImage, displayPrice, totalStock, activeSizes } = previewSummary;

  const formattedPrice = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2
  }).format(displayPrice || 0);

  return (
    <aside className={styles.previewPane} aria-label="Vista previa del producto">
      <div className={styles.previewHeader}>
        <span className={styles.previewLabel}>
          <span className={styles.liveDot} />
          Vista previa en tienda
        </span>
      </div>

      <article className={styles.previewCard}>
        <div className={styles.previewMedia}>
          {primaryImage ? (
            <img src={getImageUrl(primaryImage)} alt={formData.name || 'Vista previa'} />
          ) : (
            <div className={styles.previewPlaceholder}>
              <ShoppingBag size={30} />
              <span>Sin fotografía</span>
            </div>
          )}

          <div className={styles.previewMediaTop}>
            <span className={styles.previewPill}>
              <Tag size={11} />
              {formData.category?.trim() || 'Categoría'}
            </span>
            <span className={`${styles.previewPill} ${styles.previewStatusPill}`}>
              Oficial
            </span>
          </div>
        </div>

        <div className={styles.previewBody}>
          <span className={styles.previewEvent}>
            <Calendar size={12} />
            {selectedEventName}
          </span>

          <h4 className={styles.previewName}>
            {formData.name?.trim() || 'Nombre del producto oficial'}
          </h4>

          <p className={styles.previewDesc}>
            {formData.description?.trim() ||
              'Aquí verás la descripción, materiales y cuidados tal como la leerán los compradores.'}
          </p>

          {activeSizes.length > 0 && (
            <div className={styles.previewSizesRow}>
              {activeSizes.map((sz) => (
                <span key={sz} className={styles.previewSizeChip}>
                  {sz}
                </span>
              ))}
            </div>
          )}

          <div className={styles.previewDivider} />

          <div className={styles.previewPriceRow}>
            <span className={styles.previewPrice}>{formattedPrice}</span>
            <span className={styles.previewStock}>{totalStock} uds disponibles</span>
          </div>

          <div className={styles.previewMetaFoot}>
            {formData.delivery_pickup && (
              <span className={styles.previewPill}>
                <Store size={11} />
                Recogida en evento
              </span>
            )}
            {formData.delivery_home && (
              <span className={styles.previewPill}>
                <Truck size={11} />
                Envío a domicilio
              </span>
            )}
          </div>
        </div>
      </article>

      <p className={styles.previewTip}>
        El producto será enviado al equipo administrador para su aprobación antes de publicarse en la tienda oficial del evento.
      </p>
    </aside>
  );
};

export default React.memo(MerchLivePreview);

