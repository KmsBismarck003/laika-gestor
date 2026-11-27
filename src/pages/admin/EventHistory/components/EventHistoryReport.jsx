import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Download,
  Printer,
  Ticket,
  UserCheck,
  DollarSign,
  AlertTriangle,
  CalendarCheck
} from 'lucide-react';
import { getImageUrl } from '../../../../utils/imageUtils';
import {
  extractEventMetrics,
  formatCurrencyMXN,
  formatNumber,
  formatShortDate
} from '../utils/eventHistoryUtils';
import styles from '../styles/EventHistory.module.css';

const EventHistoryReport = ({ event, loading, onBack, onExportCsv }) => {
  const [imgError, setImgError] = useState(false);
  const m = event.metrics || extractEventMetrics(event);
  const posterUrl = event.image_url ? getImageUrl(event.image_url) : '';

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button type="button" className={styles.actionBtn} onClick={onBack}>
          <ArrowLeft size={16} />
          <span>Volver al historial</span>
        </button>

        <div className={styles.headerActions}>
          <button type="button" className={styles.actionBtn} onClick={() => window.print()}>
            <Printer size={16} />
            <span>Imprimir / PDF</span>
          </button>
          <button
            type="button"
            className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
            onClick={() => onExportCsv(event)}
          >
            <Download size={16} />
            <span>Exportar reporte CSV</span>
          </button>
        </div>
      </header>

      <section className={styles.reportHero}>
        <div className={styles.reportPoster}>
          {posterUrl && !imgError ? (
            <img src={posterUrl} alt={event.name} onError={() => setImgError(true)} />
          ) : (
            <div className={styles.mediaFallback}>
              <CalendarCheck size={30} />
              <span>Sin portada</span>
            </div>
          )}
        </div>

        <div className={styles.reportHeroContent}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>{event.name}</h1>
            <span className={`${styles.badgePill} ${styles.badgeSuccess}`}>
              Auditoría cerrada
            </span>
          </div>

          <div className={styles.metaRow}>
            <span className={styles.metaItem}>
              <Calendar size={15} />
              Finalizado el {formatShortDate(event.event_date)}
            </span>
            <span className={styles.metaItem}>
              <MapPin size={15} />
              {event.venue_name || event.venue || 'Sin sede'}
              {event.location ? ` · ${event.location}` : ''}
            </span>
          </div>

          {loading && (
            <span className={styles.subtitle}>Actualizando métricas financieras y de acceso...</span>
          )}
        </div>
      </section>

      {/* 4 KPIs Principales del Evento */}
      <section className={styles.kpiGrid} aria-label="Indicadores clave del evento">
        <div className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiLabel}>Cantidad prevista</span>
            <span className={styles.kpiIcon}>
              <Ticket size={18} />
            </span>
          </div>
          <div className={styles.kpiValue}>{formatNumber(m.capacity)}</div>
          <div className={styles.kpiMeta}>
            <span>Sin vender: {formatNumber(m.unsold)}</span>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiLabel}>Boletos vendidos</span>
            <span className={`${styles.kpiIcon} ${styles.kpiIconAccent}`}>
              <Ticket size={18} />
            </span>
          </div>
          <div className={styles.kpiValue}>{formatNumber(m.sold)}</div>
          <div className={styles.kpiMeta}>
            <span>Ocupación final</span>
            <strong>{m.sellThroughPct}%</strong>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiLabel}>Asistieron (Check-in)</span>
            <span className={`${styles.kpiIcon} ${styles.kpiIconSuccess}`}>
              <UserCheck size={18} />
            </span>
          </div>
          <div className={styles.kpiValue}>{formatNumber(m.attended)}</div>
          <div className={styles.kpiMeta}>
            <span>No-shows: {formatNumber(m.noShows)}</span>
            <strong>{m.attendancePct}%</strong>
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiLabel}>Ingreso neto</span>
            <span className={`${styles.kpiIcon} ${styles.kpiIconWarning}`}>
              <DollarSign size={18} />
            </span>
          </div>
          <div className={styles.kpiValue}>{formatCurrencyMXN(m.net)}</div>
          <div className={styles.kpiMeta}>
            <span>Ticket promedio: {formatCurrencyMXN(m.avgTicket)}</span>
          </div>
        </div>
      </section>

      {/* Bento Desglose Embudo + Finanzas */}
      <section className={styles.reportBentoGrid}>
        <div className={styles.bentoPanel}>
          <div className={styles.panelHeading}>
            <h2 className={styles.panelTitle}>Embudo de aforo y asistencia</h2>
            <span className={styles.countPill}>{m.sellThroughPct}% ocupación</span>
          </div>

          <div className={styles.progressBlock}>
            <div className={styles.progressHeader}>
              <span>Vendidos sobre aforo previsto</span>
              <span>
                {formatNumber(m.sold)} / {formatNumber(m.capacity)} ({m.sellThroughPct}%)
              </span>
            </div>
            <div className={styles.progressTrack}>
              <div className={styles.progressSold} style={{ width: `${m.sellThroughPct}%` }} />
            </div>
          </div>

          <div className={styles.progressBlock}>
            <div className={styles.progressHeader}>
              <span>Asistentes registrados sobre vendidos</span>
              <span>
                {formatNumber(m.attended)} / {formatNumber(m.sold)} ({m.attendancePct}%)
              </span>
            </div>
            <div className={styles.progressTrack}>
              <div
                className={styles.progressAttended}
                style={{ width: `${m.attendancePct}%` }}
              />
            </div>
          </div>

          <div className={styles.breakdownList}>
            <div className={styles.breakdownItem}>
              <span className={styles.breakdownKey}>Aforo previsto</span>
              <span className={styles.breakdownVal}>{formatNumber(m.capacity)}</span>
            </div>
            <div className={styles.breakdownItem}>
              <span className={styles.breakdownKey}>Boletos vendidos</span>
              <span className={styles.breakdownVal}>{formatNumber(m.sold)}</span>
            </div>
            <div className={styles.breakdownItem}>
              <span className={styles.breakdownKey}>Asistieron (escaneados en puerta)</span>
              <span className={styles.breakdownVal}>{formatNumber(m.attended)}</span>
            </div>
            <div className={styles.breakdownItem}>
              <span className={styles.breakdownKey}>Ausentes (No-shows)</span>
              <span className={styles.breakdownVal}>{formatNumber(m.noShows)}</span>
            </div>
            <div className={styles.breakdownItem}>
              <span className={styles.breakdownKey}>Cancelados / Reembolsados</span>
              <span className={styles.breakdownVal}>
                {formatNumber(m.cancelled)} / {formatNumber(m.refunded)}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.bentoPanel}>
          <div className={styles.panelHeading}>
            <h2 className={styles.panelTitle}>Balance financiero del evento</h2>
            <span className={styles.countPill}>MXN</span>
          </div>

          <div className={styles.breakdownList}>
            <div className={styles.breakdownItem}>
              <span className={styles.breakdownKey}>Ingreso proyectado (100% aforo)</span>
              <span className={styles.breakdownVal}>{formatCurrencyMXN(m.projected)}</span>
            </div>
            <div className={styles.breakdownItem}>
              <span className={styles.breakdownKey}>Ingreso bruto recaudado</span>
              <span className={styles.breakdownVal}>{formatCurrencyMXN(m.gross)}</span>
            </div>
            <div className={styles.breakdownItem}>
              <span className={styles.breakdownKey}>Monto reembolsado</span>
              <span className={styles.breakdownVal}>-{formatCurrencyMXN(m.refundedAmount)}</span>
            </div>
            <div className={styles.breakdownItem}>
              <span className={styles.breakdownKey}>Ingreso neto final</span>
              <span className={styles.breakdownVal}>{formatCurrencyMXN(m.net)}</span>
            </div>
            <div className={styles.breakdownItem}>
              <span className={styles.breakdownKey}>Valor promedio por boleto</span>
              <span className={styles.breakdownVal}>{formatCurrencyMXN(m.avgTicket)}</span>
            </div>
          </div>
        </div>

        {/* Tabla de compras recientes si existen */}
        <div className={`${styles.bentoPanel} ${styles.bentoPanelFull}`}>
          <div className={styles.panelHeading}>
            <h2 className={styles.panelTitle}>Registro de boletos y compras del evento</h2>
            <span className={styles.countPill}>{m.recentPurchases.length} movimientos</span>
          </div>

          {m.recentPurchases.length > 0 ? (
            <div className={styles.tableWrap}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Sección / Asiento</th>
                    <th>Estado</th>
                    <th>Monto</th>
                    <th>Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {m.recentPurchases.map((p, idx) => (
                    <tr key={p.id || p.ticket_code || idx}>
                      <td className={styles.monoCode}>{p.ticket_code || p.code || `#${p.id}`}</td>
                      <td>
                        {p.section_name || 'General'}
                        {p.seat_id ? ` · ${p.seat_id}` : ''}
                      </td>
                      <td>
                        <span className={styles.badgePill}>{String(p.status || 'activo')}</span>
                      </td>
                      <td>{formatCurrencyMXN(p.price || 0)}</td>
                      <td>{formatShortDate(p.purchase_date || p.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className={styles.stateCard}>
              <span className={styles.stateIcon}>
                <AlertTriangle size={22} />
              </span>
              <h3 className={styles.stateTitle}>Sin desglose individual de compras</h3>
              <p className={styles.stateDesc}>
                No se registraron ventas individuales o el resumen de transacciones aún no tiene movimientos para este evento.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default React.memo(EventHistoryReport);

