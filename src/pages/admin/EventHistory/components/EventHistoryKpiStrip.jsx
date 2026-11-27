import React from 'react';
import { CalendarCheck, Ticket, UserCheck, DollarSign } from 'lucide-react';
import { formatCurrencyMXN, formatNumber } from '../utils/eventHistoryUtils';
import styles from '../styles/EventHistory.module.css';

const EventHistoryKpiStrip = ({ kpis }) => (
  <section className={styles.kpiGrid} aria-label="Resumen acumulado del historial">
    <div className={styles.kpiCard}>
      <div className={styles.kpiTop}>
        <span className={styles.kpiLabel}>Eventos finalizados</span>
        <span className={styles.kpiIcon}>
          <CalendarCheck size={18} />
        </span>
      </div>
      <div className={styles.kpiValue}>{formatNumber(kpis.totalEvents)}</div>
      <div className={styles.kpiMeta}>
        <span>Aforo total previsto: {formatNumber(kpis.totalCapacity)}</span>
      </div>
    </div>

    <div className={styles.kpiCard}>
      <div className={styles.kpiTop}>
        <span className={styles.kpiLabel}>Vendidos vs previstos</span>
        <span className={`${styles.kpiIcon} ${styles.kpiIconAccent}`}>
          <Ticket size={18} />
        </span>
      </div>
      <div className={styles.kpiValue}>{formatNumber(kpis.totalSold)}</div>
      <div className={styles.kpiMeta}>
        <span>Ocupación promedio</span>
        <strong>{kpis.avgOccupancyPct}%</strong>
      </div>
    </div>

    <div className={styles.kpiCard}>
      <div className={styles.kpiTop}>
        <span className={styles.kpiLabel}>Asistencia real</span>
        <span className={`${styles.kpiIcon} ${styles.kpiIconSuccess}`}>
          <UserCheck size={18} />
        </span>
      </div>
      <div className={styles.kpiValue}>{formatNumber(kpis.totalAttended)}</div>
      <div className={styles.kpiMeta}>
        <span>Check-in sobre vendidos</span>
        <strong>{kpis.avgAttendancePct}%</strong>
      </div>
    </div>

    <div className={styles.kpiCard}>
      <div className={styles.kpiTop}>
        <span className={styles.kpiLabel}>Ingresos netos</span>
        <span className={`${styles.kpiIcon} ${styles.kpiIconWarning}`}>
          <DollarSign size={18} />
        </span>
      </div>
      <div className={styles.kpiValue}>{formatCurrencyMXN(kpis.totalNet)}</div>
      <div className={styles.kpiMeta}>
        <span>Bruto: {formatCurrencyMXN(kpis.totalGross)}</span>
      </div>
    </div>
  </section>
);

export default React.memo(EventHistoryKpiStrip);

