import React, { useState } from 'react';
import {
  Calendar,
  MapPin,
  BarChart3,
  Download,
  CalendarCheck
} from 'lucide-react';
import { getImageUrl } from '../../../../utils/imageUtils';
import {
  formatCurrencyMXN,
  formatNumber,
  formatShortDate,
  extractEventMetrics
} from '../utils/eventHistoryUtils';
import styles from '../styles/EventHistory.module.css';

const EventHistoryCard = ({ event, onOpenReport, onExportCsv }) => {
  const [imgError, setImgError] = useState(false);
  const metrics = event.metrics || extractEventMetrics(event);
  const resolvedPoster = event.image_url ? getImageUrl(event.image_url) : '';

  return (
    <article className={styles.eventCard}>
      <div className={styles.cardMedia}>
        {resolvedPoster && !imgError ? (
          <img
            src={resolvedPoster}
            alt={event.name}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className={styles.mediaFallback}>
            <CalendarCheck size={28} />
            <span>Evento concluido</span>
          </div>
        )}

        <div className={styles.mediaTopBadges}>
          <span className={styles.badgePill}>Finalizado</span>
          <span
            className={`${styles.badgePill} ${
              metrics.sellThroughPct >= 70 ? styles.badgeSuccess : styles.badgeWarning
            }`}
          >
            {metrics.sellThroughPct}% vendido
          </span>
        </div>
      </div>

      <div className={styles.cardBody}>
        <div>
          <h3 className={styles.cardTitle}>{event.name}</h3>
          <div className={styles.metaRow}>
            <span className={styles.metaItem}>
              <Calendar size={13} />
              {formatShortDate(event.event_date)}
            </span>
            <span className={styles.metaItem}>
              <MapPin size={13} />
              {event.venue_name || event.venue || 'Sin sede'}
            </span>
          </div>
        </div>

        <div className={styles.funnelGrid}>
          <div className={styles.funnelCell}>
            <span className={styles.funnelLabel}>Previstos</span>
            <span className={styles.funnelVal}>{formatNumber(metrics.capacity)}</span>
            <span className={styles.funnelSub}>Aforo total</span>
          </div>
          <div className={styles.funnelCell}>
            <span className={styles.funnelLabel}>Vendidos</span>
            <span className={styles.funnelVal}>{formatNumber(metrics.sold)}</span>
            <span className={styles.funnelSub}>{metrics.sellThroughPct}% aforo</span>
          </div>
          <div className={styles.funnelCell}>
            <span className={styles.funnelLabel}>Asistieron</span>
            <span className={styles.funnelVal}>{formatNumber(metrics.attended)}</span>
            <span className={styles.funnelSub}>{metrics.attendancePct}% check-in</span>
          </div>
        </div>

        <div className={styles.progressBlock}>
          <div className={styles.progressHeader}>
            <span>Conversión de aforo</span>
            <span>
              {formatNumber(metrics.sold)} / {formatNumber(metrics.capacity)}
            </span>
          </div>
          <div className={styles.progressTrack}>
            <div
              className={styles.progressSold}
              style={{ width: `${metrics.sellThroughPct}%` }}
            />
          </div>
        </div>

        <div className={styles.revenueRow}>
          <span className={styles.revenueLabel}>Ingreso neto recaudado</span>
          <span className={styles.revenueVal}>{formatCurrencyMXN(metrics.net)}</span>
        </div>
      </div>

      <div className={styles.cardFooter}>
        <button
          type="button"
          className={styles.cardPrimaryBtn}
          onClick={() => onOpenReport(event)}
        >
          <BarChart3 size={15} />
          <span>Ver reporte completo</span>
        </button>
        <button
          type="button"
          className={styles.actionBtn}
          onClick={() => onExportCsv(event)}
          title="Exportar reporte CSV"
          aria-label={`Exportar CSV de ${event.name}`}
        >
          <Download size={16} />
        </button>
      </div>
    </article>
  );
};

export default React.memo(EventHistoryCard);

