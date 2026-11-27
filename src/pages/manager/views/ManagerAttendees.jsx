import React from 'react';
import {
  Users,
  UserCheck,
  Clock,
  Ticket,
  Search,
  ChevronDown,
  Download,
  RefreshCw,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { PermissionWall } from '../../../components';
import { useManagerAttendees, exportAttendeesCsv } from '../hooks/useManagerAttendees';
import styles from '../styles/ManagerAttendees.module.css';

const ManagerAttendees = () => {
  const {
    events,
    selectedEventId,
    selectedEvent,
    filteredAttendees,
    loadingEvents,
    loadingAttendees,
    fetchError,
    searchTerm,
    setSearchTerm,
    checkinFilter,
    setCheckinFilter,
    stats,
    isCheckedInRow,
    handleEventChange,
    refreshAttendees
  } = useManagerAttendees();

  return (
    <PermissionWall permission="canViewUsers" label="la lista de asistentes">
      <div className={styles.page}>
        <header className={styles.header}>
          <div className={styles.titleBlock}>
            <h1 className={styles.title}>Gestión de Asistentes y Check-in</h1>
            <p className={styles.subtitle}>
              Consulta el padrón de compradores por evento, valida códigos de boleto y monitorea el ingreso en puerta en tiempo real.
            </p>
          </div>

          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.btn}
              onClick={refreshAttendees}
              disabled={!selectedEventId || loadingAttendees}
              title="Actualizar asistentes"
              aria-label="Actualizar asistentes"
            >
              <RefreshCw size={16} />
            </button>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnPrimary}`}
              onClick={() => exportAttendeesCsv(filteredAttendees, selectedEvent?.name)}
              disabled={filteredAttendees.length === 0}
            >
              <Download size={16} />
              <span>Exportar lista CSV</span>
            </button>
          </div>
        </header>

        <section className={styles.kpiGrid} aria-label="Resumen de asistentes del evento">
          <div className={styles.kpiCard}>
            <div className={styles.kpiTop}>
              <span className={styles.kpiLabel}>Asistentes registrados</span>
              <span className={`${styles.kpiIcon} ${styles.kpiIconAccent}`}>
                <Users size={18} />
              </span>
            </div>
            <div className={styles.kpiValue}>{loadingAttendees ? '—' : stats.total}</div>
            <span className={styles.kpiHint}>
              {selectedEvent ? selectedEvent.name : 'Selecciona un evento'}
            </span>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiTop}>
              <span className={styles.kpiLabel}>Check-in verificado</span>
              <span className={`${styles.kpiIcon} ${styles.kpiIconSuccess}`}>
                <UserCheck size={18} />
              </span>
            </div>
            <div className={styles.kpiValue}>{loadingAttendees ? '—' : stats.verified}</div>
            <span className={styles.kpiHint}>{stats.rate}% de asistencia real</span>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiTop}>
              <span className={styles.kpiLabel}>Pendientes de ingreso</span>
              <span className={`${styles.kpiIcon} ${styles.kpiIconWarning}`}>
                <Clock size={18} />
              </span>
            </div>
            <div className={styles.kpiValue}>{loadingAttendees ? '—' : stats.pending}</div>
            <span className={styles.kpiHint}>Boletos aún sin escanear</span>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiTop}>
              <span className={styles.kpiLabel}>Aforo previsto</span>
              <span className={styles.kpiIcon}>
                <Ticket size={18} />
              </span>
            </div>
            <div className={styles.kpiValue}>
              {selectedEvent ? stats.capacity.toLocaleString('es-MX') : '—'}
            </div>
            <span className={styles.kpiHint}>Capacidad configurada del evento</span>
          </div>
        </section>

        <section className={styles.panel} aria-label="Padrón de asistentes">
          <div className={styles.toolbar}>
            <div className={styles.controlsGrid}>
              <div className={styles.selectWrap}>
                <select
                  className={styles.eventSelect}
                  value={selectedEventId}
                  onChange={(e) => handleEventChange(e.target.value)}
                  disabled={loadingEvents}
                  aria-label="Seleccionar evento"
                >
                  <option value="">
                    {loadingEvents ? 'Cargando eventos...' : 'Seleccionar un evento...'}
                  </option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.name} ({ev.status || 'activo'})
                    </option>
                  ))}
                </select>
                <span className={styles.rightIcon}>
                  <ChevronDown size={15} />
                </span>
              </div>

              <div className={styles.searchWrap}>
                <span className={styles.leftIcon}>
                  <Search size={16} />
                </span>
                <input
                  type="text"
                  className={styles.searchInput}
                  placeholder="Buscar por nombre, correo, código de ticket o asiento..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  aria-label="Buscar asistente"
                />
              </div>

              <div className={styles.tabsRow} role="tablist" aria-label="Filtrar check-in">
                <button
                  type="button"
                  role="tab"
                  aria-selected={checkinFilter === 'all'}
                  className={`${styles.tabBtn} ${checkinFilter === 'all' ? styles.tabBtnActive : ''}`}
                  onClick={() => setCheckinFilter('all')}
                >
                  Todos ({stats.total})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={checkinFilter === 'verified'}
                  className={`${styles.tabBtn} ${checkinFilter === 'verified' ? styles.tabBtnActive : ''}`}
                  onClick={() => setCheckinFilter('verified')}
                >
                  Verificados ({stats.verified})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={checkinFilter === 'pending'}
                  className={`${styles.tabBtn} ${checkinFilter === 'pending' ? styles.tabBtnActive : ''}`}
                  onClick={() => setCheckinFilter('pending')}
                >
                  Pendientes ({stats.pending})
                </button>
              </div>
            </div>
          </div>

          {loadingAttendees ? (
            <div className={styles.stateBox}>
              <h3 className={styles.stateTitle}>Cargando padrón de asistentes...</h3>
            </div>
          ) : fetchError ? (
            <div className={styles.stateBox} role="alert">
              <span className={styles.stateIcon}>
                <AlertCircle size={22} />
              </span>
              <h3 className={styles.stateTitle}>Error al obtener asistentes</h3>
              <p className={styles.stateDesc}>{fetchError}</p>
              <button type="button" className={styles.btn} onClick={refreshAttendees}>
                Reintentar
              </button>
            </div>
          ) : filteredAttendees.length === 0 ? (
            <div className={styles.stateBox}>
              <span className={styles.stateIcon}>
                <Users size={22} />
              </span>
              <h3 className={styles.stateTitle}>
                {selectedEventId
                  ? 'Sin asistentes que coincidan'
                  : 'Selecciona un evento para consultar su lista'}
              </h3>
              <p className={styles.stateDesc}>
                {selectedEventId
                  ? 'Aún no hay boletos registrados o ningún asistente coincide con el filtro aplicado.'
                  : 'Elige uno de tus eventos en el selector superior para ver compradores y estado de check-in.'}
              </p>
            </div>
          ) : (
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Asistente</th>
                    <th>Evento</th>
                    <th>Código de boleto</th>
                    <th>Sección / Asiento</th>
                    <th>Check-in</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAttendees.map((row, idx) => {
                    const checked = isCheckedInRow(row);
                    const fullName =
                      `${row.first_name || row.name || ''} ${row.last_name || ''}`.trim() ||
                      'Asistente sin nombre';
                    const seatLabel =
                      [row.section_name || row.section, row.seat_id || row.seat]
                        .filter(Boolean)
                        .join(' · ') || 'General';
                    return (
                      <tr key={row.id || row.ticket_code || idx}>
                        <td>
                          <div className={styles.attendeeName}>{fullName}</div>
                          <div className={styles.attendeeEmail}>{row.email || 'Sin correo'}</div>
                        </td>
                        <td>{selectedEvent?.name || '—'}</td>
                        <td>
                          <span className={styles.monoCode}>
                            {row.ticket_code || row.code || row.ticket_type || '—'}
                          </span>
                        </td>
                        <td>{seatLabel}</td>
                        <td>
                          <span className={`${styles.badge} ${checked ? styles.badgeVerified : ''}`}>
                            {checked ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                            <span>{checked ? 'Verificado' : 'Pendiente'}</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </PermissionWall>
  );
};

export default ManagerAttendees;
