import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useNotification } from '../../../context/NotificationContext';
import { managerAPI } from '../../../services/managerService';

const isCheckedInRow = (row) => {
  if (row.checked_in || row.checkin || row.checkedIn) return true;
  const st = String(row.status || '').toLowerCase();
  return st === 'used' || st === 'redeemed' || st === 'checked_in';
};

export const exportAttendeesCsv = (rows, eventName) => {
  const safeEvent = String(eventName || 'evento')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .slice(0, 36);
  const escapeCsv = (val) => {
    const str = String(val ?? '');
    return str.includes(',') || str.includes('"') || str.includes('\n')
      ? `"${str.replace(/"/g, '""')}"`
      : str;
  };
  const headers = ['Nombre', 'Correo', 'Evento', 'Código de Boleto', 'Sección / Asiento', 'Estado Check-in'];
  const csvRows = rows.map((row) => {
    const fullName = `${row.first_name || row.name || ''} ${row.last_name || ''}`.trim() || 'Sin nombre';
    const seatInfo = [row.section_name || row.section, row.seat_id || row.seat].filter(Boolean).join(' · ') || 'General';
    return [
      fullName,
      row.email || '—',
      eventName || '—',
      row.ticket_code || row.code || row.ticket_type || '—',
      seatInfo,
      isCheckedInRow(row) ? 'Verificado' : 'Pendiente'
    ];
  });
  const content = [headers.map(escapeCsv).join(','), ...csvRows.map((r) => r.map(escapeCsv).join(','))].join('\n');
  const blob = new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Asistentes_${safeEvent}_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const useManagerAttendees = () => {
  const { user } = useAuth();
  const { error: notifyError } = useNotification();

  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [attendees, setAttendees] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingAttendees, setLoadingAttendees] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [checkinFilter, setCheckinFilter] = useState('all'); // all | verified | pending

  const fetchAttendees = useCallback(
    async (eventId) => {
      if (!eventId) {
        setAttendees([]);
        return;
      }
      setLoadingAttendees(true);
      setFetchError(null);
      try {
        const data = await managerAPI.getAttendees(eventId);
        const rows = Array.isArray(data) ? data : data?.attendees || data?.items || data?.guests || [];
        setAttendees(rows);
      } catch (err) {
        const msg = err?.message || 'Error al cargar los asistentes del evento.';
        setFetchError(msg);
        notifyError(msg);
        setAttendees([]);
      } finally {
        setLoadingAttendees(false);
      }
    },
    [notifyError]
  );

  useEffect(() => {
    let mounted = true;
    const loadEvents = async () => {
      try {
        setLoadingEvents(true);
        const data = await managerAPI.getMyEvents();
        if (!mounted) return;
        const rows = Array.isArray(data) ? data : data?.events || data?.items || [];
        setEvents(rows);
        if (rows.length > 0) {
          const defaultEv = rows.find((e) => e.status === 'published') || rows[0];
          const firstId = String(defaultEv.id);
          setSelectedEventId(firstId);
          fetchAttendees(firstId);
        }
      } catch (err) {
        if (!mounted) return;
        notifyError('Error al cargar la lista de eventos');
      } finally {
        if (mounted) setLoadingEvents(false);
      }
    };
    if (user) loadEvents();
    return () => {
      mounted = false;
    };
  }, [user, fetchAttendees, notifyError]);

  const handleEventChange = useCallback(
    (eventId) => {
      setSelectedEventId(eventId);
      setSearchTerm('');
      setCheckinFilter('all');
      if (eventId) fetchAttendees(eventId);
      else setAttendees([]);
    },
    [fetchAttendees]
  );

  const selectedEvent = useMemo(
    () => events.find((e) => String(e.id) === String(selectedEventId)) || null,
    [events, selectedEventId]
  );

  const stats = useMemo(() => {
    const total = attendees.length;
    let verified = 0;
    for (const row of attendees) {
      if (isCheckedInRow(row)) verified += 1;
    }
    const pending = Math.max(0, total - verified);
    const rate = total > 0 ? Math.round((verified / total) * 100) : 0;
    const capacity = Number(selectedEvent?.total_tickets || 0) || 0;
    return { total, verified, pending, rate, capacity };
  }, [attendees, selectedEvent]);

  const filteredAttendees = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return attendees.filter((row) => {
      const checked = isCheckedInRow(row);
      if (checkinFilter === 'verified' && !checked) return false;
      if (checkinFilter === 'pending' && checked) return false;
      if (!q) return true;
      const fullName = `${row.first_name || row.name || ''} ${row.last_name || ''}`.toLowerCase();
      const email = String(row.email || '').toLowerCase();
      const code = String(row.ticket_code || row.code || '').toLowerCase();
      const seat = String(row.seat_id || row.seat || '').toLowerCase();
      return fullName.includes(q) || email.includes(q) || code.includes(q) || seat.includes(q);
    });
  }, [attendees, searchTerm, checkinFilter]);

  return {
    events,
    selectedEventId,
    selectedEvent,
    attendees,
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
    refreshAttendees: () => fetchAttendees(selectedEventId)
  };
};

