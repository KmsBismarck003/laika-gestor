import { useState, useEffect, useCallback, useMemo } from 'react';
import api, { venueAPI } from '../../../../../services/api';
import { useAuth } from '../../../../../context/AuthContext';
import { useNotification } from '../../../../../context/NotificationContext';

export const parseLocalCalendarDate = (dateValue) => {
  if (!dateValue) return new Date(NaN);
  const raw = String(dateValue).trim();
  const isoOnly = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoOnly) {
    const [, y, m, d] = isoOnly;
    return new Date(Number(y), Number(m) - 1, Number(d), 12, 0, 0);
  }
  return new Date(raw);
};

export const formatLocalCalendarDate = (dateValue, options = {}) => {
  const parsed = parseLocalCalendarDate(dateValue);
  if (Number.isNaN(parsed.getTime())) return dateValue || 'Fecha no definida';
  return parsed.toLocaleDateString('es-MX', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options
  });
};

export const computeFunctionStatus = (funcDate, funcTime) => {
  try {
    const parsedDay = parseLocalCalendarDate(funcDate);
    if (Number.isNaN(parsedDay.getTime())) {
      return { label: 'Programada', tone: 'active' };
    }
    const timeParts = String(funcTime || '00:00').split(':');
    const h = parseInt(timeParts[0], 10) || 0;
    const m = parseInt(timeParts[1], 10) || 0;
    const funcDateTime = new Date(
      parsedDay.getFullYear(),
      parsedDay.getMonth(),
      parsedDay.getDate(),
      h,
      m,
      0
    );
    const now = new Date();
    const diffHours = (funcDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (diffHours < -3) return { label: 'Concluida', tone: 'archived' };
    if (diffHours >= -3 && diffHours <= 6) return { label: 'En curso hoy', tone: 'live' };
    return { label: 'Programada', tone: 'active' };
  } catch {
    return { label: 'Programada', tone: 'active' };
  }
};

export const useEventFunctions = ({ event, eventId, onRefresh }) => {
  const { user } = useAuth();
  const { success, error: showError, warning } = useNotification();

  const [venues, setVenues] = useState([]);
  const [roomsByVenue, setRoomsByVenue] = useState({});
  const [modalMode, setModalMode] = useState(null); // null | 'create' | 'edit'
  const [editingFn, setEditingFn] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const [formState, setFormState] = useState({
    date: '',
    time: '',
    venue_id: '',
    room_id: '',
    change_reason: ''
  });

  const functionsList = useMemo(
    () => (Array.isArray(event?.functions) ? event.functions : []),
    [event?.functions]
  );

  const loadRooms = useCallback(async (venueId) => {
    if (!venueId) return [];
    const key = String(venueId);
    try {
      const data = await venueAPI.getRooms(venueId);
      const list = Array.isArray(data) ? data : [];
      setRoomsByVenue((prev) => ({ ...prev, [key]: list }));
      return list;
    } catch {
      setRoomsByVenue((prev) => ({ ...prev, [key]: [] }));
      return [];
    }
  }, []);

  useEffect(() => {
    if (!modalMode) return;
    let active = true;
    const loadVenues = async () => {
      try {
        const params = { status_filter: 'active' };
        const role = (user?.role || '').toLowerCase();
        if (role === 'gestor' || role === 'manager') {
          params.manager_id = user.id;
        }
        const data = await venueAPI.getAll(params);
        if (active) setVenues(Array.isArray(data) ? data : []);
      } catch {
        if (active) setVenues([]);
      }
    };
    loadVenues();
    return () => {
      active = false;
    };
  }, [modalMode, user]);

  const openCreateModal = useCallback(() => {
    const defaultVenue = event?.venue_id ? String(event.venue_id) : '';
    const defaultRoom = event?.room_id ? String(event.room_id) : '';
    setEditingFn(null);
    setFormState({
      date: '',
      time: event?.event_time ? String(event.event_time).substring(0, 5) : '20:00',
      venue_id: defaultVenue,
      room_id: defaultRoom,
      change_reason: ''
    });
    if (defaultVenue) loadRooms(defaultVenue);
    setModalMode('create');
  }, [event?.venue_id, event?.room_id, event?.event_time, loadRooms]);

  const openEditModal = useCallback(
    (fn) => {
      const vId = fn.venue_id ? String(fn.venue_id) : event?.venue_id ? String(event.venue_id) : '';
      const rId = fn.room_id ? String(fn.room_id) : '';
      setEditingFn(fn);
      setFormState({
        date: fn.date ? String(fn.date).split('T')[0] : '',
        time: fn.time ? String(fn.time).substring(0, 5) : '20:00',
        venue_id: vId,
        room_id: rId,
        change_reason: ''
      });
      if (vId) loadRooms(vId);
      setModalMode('edit');
    },
    [event?.venue_id, loadRooms]
  );

  const closeModal = useCallback(() => {
    if (submitting) return;
    setModalMode(null);
    setEditingFn(null);
  }, [submitting]);

  const handleFieldChange = useCallback(
    (field, value) => {
      setFormState((prev) => {
        const next = { ...prev, [field]: value };
        if (field === 'venue_id') {
          next.room_id = '';
          if (value) loadRooms(value);
        }
        return next;
      });
    },
    [loadRooms]
  );

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (submitting) return;

      if (!formState.date || !formState.time) {
        warning('Selecciona una fecha y horario válidos.');
        return;
      }

      const soldCount = Number(editingFn?.sold_tickets || 0);
      if (modalMode === 'edit' && soldCount > 0 && !formState.change_reason.trim()) {
        warning('Ingresa el motivo oficial de reprogramación para notificar a los compradores.');
        return;
      }

      setSubmitting(true);
      try {
        const payload = {
          date: formState.date,
          time: formState.time,
          venue_id: formState.venue_id ? Number(formState.venue_id) : null,
          room_id: formState.room_id ? Number(formState.room_id) : null,
          change_reason: formState.change_reason.trim() || null
        };

        if (modalMode === 'create') {
          await api.manager.addEventFunction(eventId, payload);
          success('Nueva fecha y horario agregados al evento.');
        } else if (modalMode === 'edit' && editingFn?.id) {
          const res = await api.manager.updateEventFunction(eventId, editingFn.id, payload);
          const sent = Number(res?.notifications_sent || 0);
          success(
            sent > 0
              ? `Función reprogramada. Se notificó automáticamente a ${sent} comprador(es).`
              : 'Fecha y horario actualizados correctamente.'
          );
        }

        setModalMode(null);
        setEditingFn(null);
        if (onRefresh) await onRefresh();
      } catch (err) {
        const msg =
          err?.data?.message ||
          err?.response?.data?.message ||
          err?.message ||
          'No se pudo guardar el cambio de horario.';
        showError(msg);
      } finally {
        setSubmitting(false);
      }
    },
    [submitting, formState, editingFn, modalMode, eventId, onRefresh, warning, success, showError]
  );

  const handleDeleteFunction = useCallback(
    async (fn) => {
      const sold = Number(fn?.sold_tickets || 0);
      if (sold > 0) {
        warning(`No puedes eliminar esta función porque tiene ${sold} boleto(s) vendidos. Reprográmala.`);
        return;
      }
      if (functionsList.length <= 1) {
        warning('El evento debe conservar al menos una función. Reprográmala o cancela el evento.');
        return;
      }
      if (!window.confirm(`¿Eliminar la función del ${formatLocalCalendarDate(fn.date)} (${String(fn.time).substring(0, 5)} hrs)?`)) {
        return;
      }

      setDeletingId(fn.id);
      try {
        await api.manager.deleteEventFunction(eventId, fn.id);
        success('Función eliminada del calendario.');
        if (onRefresh) await onRefresh();
      } catch (err) {
        const msg = err?.data?.message || err?.message || 'No se pudo eliminar la función.';
        showError(msg);
      } finally {
        setDeletingId(null);
      }
    },
    [functionsList.length, eventId, onRefresh, warning, success, showError]
  );

  const availableRooms = useMemo(() => {
    const key = formState.venue_id ? String(formState.venue_id) : '';
    return key ? roomsByVenue[key] || [] : [];
  }, [formState.venue_id, roomsByVenue]);

  const totalPages = Math.max(1, Math.ceil(functionsList.length / pageSize));
  const paginatedFunctions = useMemo(
    () => functionsList.slice((page - 1) * pageSize, page * pageSize),
    [functionsList, page]
  );

  return {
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
  };
};
