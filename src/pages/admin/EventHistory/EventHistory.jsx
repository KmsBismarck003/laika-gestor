import React from 'react';
import {
  Search,
  ChevronDown,
  Download,
  RefreshCw,
  History,
  AlertCircle
} from 'lucide-react';
import { LoadingScreen } from '../../../components';
import { useEventHistory } from './hooks/useEventHistory';
import EventHistoryKpiStrip from './components/EventHistoryKpiStrip';
import EventHistoryCard from './components/EventHistoryCard';
import EventHistoryReport from './components/EventHistoryReport';
import {
  exportHistorySummaryCsv,
  exportSingleEventReportCsv
} from './utils/eventHistoryUtils';
import styles from './styles/EventHistory.module.css';

const EventHistory = () => {
  const {
    filteredEvents,
    globalKpis,
    loading,
    fetchError,
    searchTerm,
    setSearchTerm,
    sortBy,
    setSortBy,
    selectedEvent,
    loadingReport,
    fetchHistoricalEvents,
    openEventReport,
    closeEventReport
  } = useEventHistory();

  if (loading) {
    return <LoadingScreen label="Cargando historial y reportes..." />;
  }

  if (selectedEvent) {
    return (
      <EventHistoryReport
        event={selectedEvent}
        loading={loadingReport}
        onBack={closeEventReport}
        onExportCsv={exportSingleEventReportCsv}
      />
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.titleBlock}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>Historial de Eventos Finalizados</h1>
            <span className={styles.countPill}>{globalKpis.totalEvents} concluidos</span>
          </div>
          <p className={styles.subtitle}>
            Audita aforo previsto vs. boletos vendidos, asistencia real en puerta, no-shows e ingresos netos por evento.
          </p>
        </div>

        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.actionBtn}
            onClick={fetchHistoricalEvents}
            title="Actualizar historial"
            aria-label="Actualizar historial"
          >
            <RefreshCw size={16} />
          </button>
          <button
            type="button"
            className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
            onClick={() => exportHistorySummaryCsv(filteredEvents)}
            disabled={filteredEvents.length === 0}
          >
            <Download size={16} />
            <span>Exportar reporte CSV</span>
          </button>
        </div>
      </header>

      <EventHistoryKpiStrip kpis={globalKpis} />

      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <span className={styles.searchIcon}>
            <Search size={16} />
          </span>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Buscar evento finalizado, recinto o ciudad..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Buscar eventos finalizados"
          />
        </div>

        <div className={styles.selectWrap}>
          <select
            className={styles.sortSelect}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Ordenar eventos"
          >
            <option value="date_desc">Más recientes</option>
            <option value="revenue_desc">Mayor ingreso neto</option>
            <option value="occupancy_desc">Mayor % vendido</option>
            <option value="attendance_desc">Mayor % asistencia</option>
          </select>
          <span className={styles.selectChevron}>
            <ChevronDown size={15} />
          </span>
        </div>
      </div>

      {fetchError ? (
        <div className={styles.stateCard} role="alert">
          <span className={styles.stateIcon}>
            <AlertCircle size={24} />
          </span>
          <h3 className={styles.stateTitle}>Error al cargar el historial</h3>
          <p className={styles.stateDesc}>{fetchError}</p>
          <button type="button" className={styles.actionBtn} onClick={fetchHistoricalEvents}>
            <RefreshCw size={15} />
            <span>Reintentar</span>
          </button>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className={styles.stateCard}>
          <span className={styles.stateIcon}>
            <History size={24} />
          </span>
          <h3 className={styles.stateTitle}>Sin eventos finalizados</h3>
          <p className={styles.stateDesc}>
            {searchTerm
              ? 'Ningún evento concluido coincide con tu búsqueda.'
              : 'Los eventos aparecerán automáticamente aquí cuando concluya su fecha y hora.'}
          </p>
        </div>
      ) : (
        <section className={styles.cardsGrid} aria-label="Tarjetas de eventos concluidos">
          {filteredEvents.map((ev) => (
            <EventHistoryCard
              key={ev.id}
              event={ev}
              onOpenReport={openEventReport}
              onExportCsv={exportSingleEventReportCsv}
            />
          ))}
        </section>
      )}
    </div>
  );
};

export default EventHistory;
