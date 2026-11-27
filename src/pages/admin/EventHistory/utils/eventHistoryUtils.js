/**
 * Utilidades puras para cálculo de métricas, formateo y exportación CSV
 * del Historial de Eventos Finalizados (laika-gestor).
 */

export const formatCurrencyMXN = (value) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2
  }).format(Number(value) || 0);

export const formatNumber = (value) =>
  new Intl.NumberFormat('es-MX').format(Number(value) || 0);

export const formatShortDate = (dateValue) => {
  if (!dateValue) return 'Sin fecha';
  const raw = String(dateValue);
  const normalized = raw.includes('T') ? raw : `${raw}T12:00:00`;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return raw;
  return new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(parsed);
};

export const extractEventMetrics = (event, detail = null, ticketsExtra = null, revenueExtra = null) => {
  const src = detail || event || {};
  const ts = src.ticket_summary || ticketsExtra || {};
  const rs = src.revenue_summary || revenueExtra || {};

  const capacity = Number(ts.total_capacity ?? src.total_tickets ?? event?.total_tickets ?? 0) || 0;
  const sold = Number(ts.sold ?? rs.tickets_sold ?? 0) || 0;
  const attended = Number(ts.used ?? 0) || 0;
  const cancelled = Number(ts.cancelled ?? 0) || 0;
  const refunded = Number(ts.refunded ?? rs.tickets_refunded ?? 0) || 0;
  const active = Number(ts.active ?? Math.max(0, sold - attended - cancelled - refunded)) || 0;
  const noShows = Math.max(0, sold - attended - cancelled - refunded);
  const unsold = Math.max(0, capacity - sold);

  const sellThroughPct =
    ts.sell_through_pct != null && Number(ts.sell_through_pct) > 0
      ? Math.min(100, Math.round(Number(ts.sell_through_pct)))
      : capacity > 0
        ? Math.min(100, Math.round((sold / capacity) * 100))
        : 0;

  const attendancePct =
    sold > 0 ? Math.min(100, Math.round((attended / sold) * 100)) : 0;

  const basePrice = Number(src.price ?? event?.price ?? 0) || 0;
  const gross = Number(rs.gross ?? 0) || 0;
  const refundedAmount = Number(rs.refunded_amount ?? 0) || 0;
  const net = rs.net != null ? Number(rs.net) || 0 : Math.max(0, gross - refundedAmount);
  const projected =
    Number(rs.projected_total) > 0 ? Number(rs.projected_total) : capacity * basePrice;
  const avgTicket = sold > 0 ? gross / sold : basePrice;

  const recentPurchases = Array.isArray(ts.recent_purchases) ? ts.recent_purchases : [];

  return {
    capacity,
    sold,
    attended,
    noShows,
    unsold,
    active,
    cancelled,
    refunded,
    sellThroughPct,
    attendancePct,
    projected,
    gross,
    refundedAmount,
    net,
    avgTicket,
    recentPurchases
  };
};

export const aggregateHistoryKpis = (enrichedEvents = []) => {
  const totals = {
    totalEvents: enrichedEvents.length,
    totalCapacity: 0,
    totalSold: 0,
    totalAttended: 0,
    totalGross: 0,
    totalNet: 0,
    totalRefundedAmount: 0
  };

  for (const item of enrichedEvents) {
    const m = item.metrics || extractEventMetrics(item);
    totals.totalCapacity += m.capacity;
    totals.totalSold += m.sold;
    totals.totalAttended += m.attended;
    totals.totalGross += m.gross;
    totals.totalNet += m.net;
    totals.totalRefundedAmount += m.refundedAmount;
  }

  return {
    ...totals,
    avgOccupancyPct:
      totals.totalCapacity > 0
        ? Math.min(100, Math.round((totals.totalSold / totals.totalCapacity) * 100))
        : 0,
    avgAttendancePct:
      totals.totalSold > 0
        ? Math.min(100, Math.round((totals.totalAttended / totals.totalSold) * 100))
        : 0
  };
};

const escapeCsv = (val) => {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const downloadCsv = (filename, headers, rows) => {
  const csvLines = [
    headers.map(escapeCsv).join(','),
    ...rows.map((row) => row.map(escapeCsv).join(','))
  ];
  const blob = new Blob([`\uFEFF${csvLines.join('\n')}`], {
    type: 'text/csv;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportHistorySummaryCsv = (enrichedEvents = []) => {
  const headers = [
    'ID Evento',
    'Evento',
    'Fecha',
    'Recinto',
    'Aforo Previsto',
    'Boletos Vendidos',
    'Ocupacion (%)',
    'Asistieron (Check-in)',
    'Asistencia Real (%)',
    'Ausentes (No-show)',
    'Cancelados',
    'Reembolsados',
    'Ingreso Bruto (MXN)',
    'Reembolsos (MXN)',
    'Ingreso Neto (MXN)'
  ];

  const rows = enrichedEvents.map((ev) => {
    const m = ev.metrics || extractEventMetrics(ev);
    return [
      ev.id,
      ev.name,
      ev.event_date || '',
      ev.venue_name || ev.venue || 'Sin recinto',
      m.capacity,
      m.sold,
      `${m.sellThroughPct}%`,
      m.attended,
      `${m.attendancePct}%`,
      m.noShows,
      m.cancelled,
      m.refunded,
      m.gross.toFixed(2),
      m.refundedAmount.toFixed(2),
      m.net.toFixed(2)
    ];
  });

  downloadCsv(
    `Reporte_Historial_Eventos_${new Date().toISOString().slice(0, 10)}.csv`,
    headers,
    rows
  );
};

export const exportSingleEventReportCsv = (eventItem) => {
  if (!eventItem) return;
  const m = eventItem.metrics || extractEventMetrics(eventItem);
  const safeName = String(eventItem.name || `evento_${eventItem.id}`)
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .slice(0, 40);

  const headers = ['Indicador', 'Valor', 'Detalle'];
  const rows = [
    ['Evento', eventItem.name, `ID #${eventItem.id}`],
    ['Fecha de realización', eventItem.event_date || 'N/A', eventItem.venue_name || eventItem.venue || 'Sin sede'],
    ['Cantidad prevista (Aforo)', m.capacity, 'Capacidad configurada'],
    ['Boletos vendidos', m.sold, `${m.sellThroughPct}% de ocupación`],
    ['Boletos sin vender', m.unsold, 'Remanente sobre aforo'],
    ['Asistentes reales (Check-in)', m.attended, `${m.attendancePct}% sobre vendidos`],
    ['Ausentes (No-show)', m.noShows, 'Vendidos sin registro en puerta'],
    ['Cancelados', m.cancelled, 'Boletos cancelados'],
    ['Reembolsados', m.refunded, formatCurrencyMXN(m.refundedAmount)],
    ['Ingreso proyectado (100% aforo)', m.projected.toFixed(2), 'MXN'],
    ['Ingreso bruto real', m.gross.toFixed(2), 'MXN'],
    ['Ingreso neto final', m.net.toFixed(2), 'MXN'],
    ['Ticket promedio', m.avgTicket.toFixed(2), 'MXN']
  ];

  downloadCsv(`Reporte_${safeName}_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
};

