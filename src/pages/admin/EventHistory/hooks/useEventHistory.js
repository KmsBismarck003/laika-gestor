import { useState, useEffect, useCallback, useMemo } from 'react';
import { apiClient } from '../../../../services/apiClient';
import { managerAPI } from '../../../../services/managerService';
import { useNotification } from '../../../../context/NotificationContext';
import {
  extractEventMetrics,
  aggregateHistoryKpis
} from '../utils/eventHistoryUtils';

/**
 * Hook de dominio para Historial de Eventos Finalizados en laika-gestor.
 * Enriquecimiento real mediante GET /events/historical + detalle/tickets/revenue reales.
 */
export const useEventHistory = () => {
  const { error: showError } = useNotification();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date_desc');

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loadingReport, setLoadingReport] = useState(false);

  const fetchHistoricalEvents = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const res = await apiClient.get('/events/historical');
      const baseList = Array.isArray(res) ? res : [];

      // Enriquecer cada evento con su detalle real (ticket_summary & revenue_summary)
      const enriched = await Promise.all(
        baseList.map(async (ev) => {
          try {
            const detail = await managerAPI.getEventDetail(ev.id);
            return {
              ...ev,
              ...detail,
              metrics: extractEventMetrics(ev, detail)
            };
          } catch {
            return {
              ...ev,
              metrics: extractEventMetrics(ev)
            };
          }
        })
      );

      setEvents(enriched);
    } catch (err) {
      const msg = err?.message || 'No se pudo cargar el historial de eventos.';
      setFetchError(msg);
      showError(msg);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchHistoricalEvents();
  }, [fetchHistoricalEvents]);

  const openEventReport = useCallback(async (eventItem) => {
    setSelectedEvent(eventItem);
    setLoadingReport(true);
    try {
      const [detailRes, ticketsRes, revenueRes] = await Promise.allSettled([
        managerAPI.getEventDetail(eventItem.id),
        managerAPI.getEventTickets(eventItem.id),
        managerAPI.getEventRevenue(eventItem.id)
      ]);

      const detail = detailRes.status === 'fulfilled' ? detailRes.value : eventItem;
      const ticketsExtra = ticketsRes.status === 'fulfilled' ? ticketsRes.value : null;
      const revenueExtra = revenueRes.status === 'fulfilled' ? revenueRes.value : null;

      setSelectedEvent({
        ...eventItem,
        ...detail,
        metrics: extractEventMetrics(eventItem, detail, ticketsExtra, revenueExtra)
      });
    } catch {
      // Mantiene las métricas ya precargadas
    } finally {
      setLoadingReport(false);
    }
  }, []);

  const closeEventReport = useCallback(() => {
    setSelectedEvent(null);
  }, []);

  const globalKpis = useMemo(() => aggregateHistoryKpis(events), [events]);

  const filteredEvents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = q
      ? events.filter((ev) => {
          const name = (ev.name || '').toLowerCase();
          const venue = (ev.venue_name || ev.venue || '').toLowerCase();
          const loc = (ev.location || '').toLowerCase();
          return name.includes(q) || venue.includes(q) || loc.includes(q);
        })
      : [...events];

    filtered.sort((a, b) => {
      const ma = a.metrics || extractEventMetrics(a);
      const mb = b.metrics || extractEventMetrics(b);
      if (sortBy === 'revenue_desc') return mb.net - ma.net;
      if (sortBy === 'occupancy_desc') return mb.sellThroughPct - ma.sellThroughPct;
      if (sortBy === 'attendance_desc') return mb.attendancePct - ma.attendancePct;
      return String(b.event_date || '').localeCompare(String(a.event_date || ''));
    });

    return filtered;
  }, [events, searchTerm, sortBy]);

  return {
    events,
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
  };
};

