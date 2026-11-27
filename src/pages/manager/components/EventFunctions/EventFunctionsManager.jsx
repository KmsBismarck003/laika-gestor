import React from 'react';
import {
  Calendar,
  CalendarCheck,
  Clock,
  Plus,
  RotateCw,
  Edit3,
  Trash2,
  ChevronRight,
  Building2,
  AlertTriangle,
  Ticket
} from 'lucide-react';
import { Button, Modal } from '../../../../components';
import Pagination from '../../../../components/Pagination/Pagination';
import {
  useEventFunctions,
  formatLocalCalendarDate,
  computeFunctionStatus
} from './hooks/useEventFunctions';
import styles from './styles/EventFunctionsManager.module.css';

const FORM_ID = 'event-function-schedule-form';

const EventFunctionsManager = ({ event, eventId, loading = false, onRefresh, onViewTickets }) => {
  const {
    functionsList,
    paginatedFunctions,
    page,
    setPage,
    totalPages,
    venues,
    availableRooms,
    modalMode,
    editingFn,
    formState,
    submitting,
    deletingId,
    openCreateModal,
    openEditModal,
    closeModal,
    handleFieldChange,
    handleSubmit,
    handleDeleteFunction
  } = useEventFunctions({ event, eventId, onRefresh });

  const editingSoldCount = Number(editingFn?.sold_tickets || 0);

  const modalFooter = (
    <div className={styles.modalFooter}>
      <Button variant="secondary" onClick={closeModal} disabled={submitting}>
        Cancelar
      </Button>
      <Button type="submit" form={FORM_ID} variant="primary" disabled={submitting}>
        {submitting
          ? 'Guardando...'
          : modalMode === 'edit'
            ? 'Guardar reprogramación'
            : 'Agregar función'}
      </Button>
    </div>
  );

  return (
    <section className={styles.card} aria-label="Fechas y recintos programados">
      <div className={styles.header}>
        <div className={styles.headerTitleGroup}>
          <div className={styles.iconBox}>
            <CalendarCheck size={19} />
          </div>
          <div>
            <h3 className={styles.title}>Fechas y Recintos Programados</h3>
            <span className={styles.subtitle}>
              {functionsList.length > 0
                ? `${functionsList.length} función(es) configuradas · Reprograma o agrega horarios directamente`
                : '1 fecha base configurada · Agrega funciones adicionales o ajusta el horario'}
            </span>
          </div>
        </div>

        <div className={styles.headerActions}>
          <Button variant="primary" size="small" onClick={openCreateModal}>
            <Plus size={15} /> Agregar Fecha / Horario
          </Button>
          <Button variant="secondary" size="small" onClick={() => onRefresh?.()} disabled={loading}>
            <RotateCw size={14} /> Actualizar
          </Button>
        </div>
      </div>

      {functionsList.length > 0 ? (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Horario</th>
                  <th>Recinto / Sala</th>
                  <th>Boletos</th>
                  <th>Estado</th>
                  <th style={{ textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {paginatedFunctions.map((fn, idx) => {
                  const statusObj = computeFunctionStatus(fn.date, fn.time);
                  const sold = Number(fn.sold_tickets || 0);
                  const statusClass =
                    statusObj.tone === 'live'
                      ? styles.statusLive
                      : statusObj.tone === 'archived'
                        ? styles.statusArchived
                        : styles.statusActive;
                  const canDelete = sold === 0 && functionsList.length > 1;

                  return (
                    <tr key={fn.id || idx}>
                      <td>
                        <span className={styles.pill}>
                          <Calendar size={13} />
                          {formatLocalCalendarDate(fn.date)}
                        </span>
                      </td>
                      <td>
                        <span className={styles.pill}>
                          <Clock size={13} />
                          {String(fn.time || '00:00').substring(0, 5)} hrs
                        </span>
                      </td>
                      <td>
                        <span className={styles.venueName}>
                          {fn.venue_name || event?.venue || 'Recinto Principal'}
                        </span>
                        {fn.room_name && <span className={styles.roomSub}>Sala: {fn.room_name}</span>}
                      </td>
                      <td>
                        <span className={`${styles.soldBadge} ${sold > 0 ? styles.soldBadgeActive : ''}`}>
                          <Ticket size={12} /> {sold} vendidos
                        </span>
                      </td>
                      <td>
                        <span className={`${styles.statusBadge} ${statusClass}`}>
                          {statusObj.label}
                        </span>
                      </td>
                      <td>
                        <div className={styles.rowActions}>
                          <button
                            type="button"
                            className={styles.actionBtn}
                            onClick={() => openEditModal(fn)}
                            title="Cambiar fecha u horario de esta función"
                          >
                            <Edit3 size={14} /> Reprogramar
                          </button>
                          <button
                            type="button"
                            className={styles.actionBtn}
                            onClick={onViewTickets}
                          >
                            Boletos <ChevronRight size={14} />
                          </button>
                          <button
                            type="button"
                            className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
                            onClick={() => handleDeleteFunction(fn)}
                            disabled={!canDelete || deletingId === fn.id}
                            title={
                              sold > 0
                                ? `Bloqueado: ${sold} boleto(s) vendidos`
                                : functionsList.length <= 1
                                  ? 'Debe existir al menos 1 función'
                                  : 'Eliminar función'
                            }
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className={styles.paginationWrap}>
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </>
      ) : (
        <div className={styles.emptyState}>
          <Building2 size={36} />
          <h4 className={styles.emptyTitle}>
            Recinto Principal: {event?.venue || 'No asignado'}
          </h4>
          <p className={styles.emptyText}>
            Este evento está programado para el{' '}
            <strong>{formatLocalCalendarDate(event?.event_date)}</strong> en{' '}
            {event?.location || 'sede principal'}. Puedes agregar nuevas fechas y horarios aquí mismo.
          </p>
          <Button variant="primary" onClick={openCreateModal}>
            <Plus size={15} /> Programar Fecha Adicional
          </Button>
        </div>
      )}

      <Modal
        isOpen={Boolean(modalMode)}
        onClose={closeModal}
        title={modalMode === 'edit' ? 'Reprogramar Fecha y Horario' : 'Agregar Nueva Fecha / Horario'}
        size="medium"
        footer={modalFooter}
      >
        <form id={FORM_ID} onSubmit={handleSubmit} className={styles.modalForm}>
          {modalMode === 'edit' && (
            <div className={styles.protocolBanner} role="note">
              <AlertTriangle size={18} className={styles.protocolIcon} />
              <div>
                <span className={styles.protocolTitle}>
                  Protocolo de reprogramación ({editingSoldCount} boletos vendidos)
                </span>
                Los boletos ya emitidos conservarán su mismo QR y asiento para la nueva fecha. Al
                guardar, se notificará automáticamente a los compradores y se habilitará una ventana
                de 14 días para solicitar reembolso si no pueden asistir.
              </div>
            </div>
          )}

          <div className={styles.grid2}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="ef-date">
                Fecha *
              </label>
              <input
                id="ef-date"
                type="date"
                className={styles.input}
                value={formState.date}
                onChange={(e) => handleFieldChange('date', e.target.value)}
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="ef-time">
                Horario de inicio *
              </label>
              <input
                id="ef-time"
                type="time"
                className={styles.input}
                value={formState.time}
                onChange={(e) => handleFieldChange('time', e.target.value)}
                required
              />
            </div>
          </div>

          <div className={styles.grid2}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="ef-venue">
                Recinto
              </label>
              <select
                id="ef-venue"
                className={styles.select}
                value={formState.venue_id}
                onChange={(e) => handleFieldChange('venue_id', e.target.value)}
                disabled={modalMode === 'edit' && editingSoldCount > 0}
              >
                <option value="">Recinto principal del evento</option>
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} {v.city ? `(${v.city})` : ''}
                  </option>
                ))}
              </select>
              {modalMode === 'edit' && editingSoldCount > 0 && (
                <span className={styles.hint}>
                  Bloqueado porque ya hay boletos vendidos en esta función.
                </span>
              )}
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="ef-room">
                Sala (opcional)
              </label>
              <select
                id="ef-room"
                className={styles.select}
                value={formState.room_id}
                onChange={(e) => handleFieldChange('room_id', e.target.value)}
                disabled={
                  availableRooms.length === 0 || (modalMode === 'edit' && editingSoldCount > 0)
                }
              >
                <option value="">
                  {availableRooms.length > 0 ? 'Acceso general / Sin sala' : 'Sin salas disponibles'}
                </option>
                {availableRooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {modalMode === 'edit' && (
            <div className={styles.field}>
              <label className={styles.label} htmlFor="ef-reason">
                Motivo del cambio {editingSoldCount > 0 ? '*' : '(opcional)'}
              </label>
              <textarea
                id="ef-reason"
                className={styles.textarea}
                value={formState.change_reason}
                onChange={(e) => handleFieldChange('change_reason', e.target.value)}
                placeholder="Ej. Ajuste logístico de producción por causas de fuerza mayor..."
                required={editingSoldCount > 0}
              />
              <span className={styles.hint}>
                Este mensaje se incluirá en la notificación enviada a los compradores.
              </span>
            </div>
          )}
        </form>
      </Modal>
    </section>
  );
};

export default EventFunctionsManager;

