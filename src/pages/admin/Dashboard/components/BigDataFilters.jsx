import React from 'react';
import { Filter, ChevronDown, Download } from 'lucide-react';
import { Card } from '../../../../components';

const BigDataFilters = ({
    openFiltersPanel,
    setOpenFiltersPanel,
    eventsList,
    filters,
    handleFilterChange,
    chartType,
    setChartType,
    colorMode,
    setColorMode,
    executeAnalysis,
    executeMLAnalysis,
    analysisMode,
    handleExportExcel
}) => {
    return (
        <Card style={{ 
            padding: openFiltersPanel ? '1.35rem' : '1rem 1.2rem', 
            background: 'var(--manager-card-bg, var(--bg-card))', 
            border: '1px solid var(--manager-border, var(--border-color))', 
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)', 
            borderRadius: '16px', 
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', 
            overflow: 'hidden'
        }}>
            <button 
                type="button"
                onClick={() => setOpenFiltersPanel(v => !v)} 
                style={{ 
                    width: '100%', 
                    minHeight: '44px',
                    background: 'transparent', 
                    border: 'none', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between', 
                    padding: 0, 
                    cursor: 'pointer',
                    marginBottom: openFiltersPanel ? '1.25rem' : '0'
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ background: 'var(--manager-card-surface, var(--bg-tertiary))', border: '1px solid var(--manager-border, var(--border-color))', padding: '7px', borderRadius: '9px', color: 'var(--manager-text, var(--text-primary))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Filter size={16} />
                    </div>
                    <h3 style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--manager-text, var(--text-primary))', margin: 0, letterSpacing: '0.03em' }}>FILTROS AVANZADOS</h3>
                </div>
                <ChevronDown size={18} style={{ color: 'var(--manager-text-muted, var(--text-muted))', transform: openFiltersPanel ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease' }} />
            </button>
            
            {openFiltersPanel && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                    <div className="filter-group">
                        <label>Filtrar por Evento</label>
                        <select name="event_id" value={filters.event_id} onChange={handleFilterChange} className="select-premium">
                            <option value="">Todos los eventos</option>
                            {eventsList.map(ev => (
                                <option key={ev.id} value={ev.id}>
                                    {ev.name} ({ev.venue || 'Ubicación General'})
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    <div className="filter-group">
                        <label>Rango Temporal</label>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <input type="date" name="date_from" value={filters.date_from} onChange={handleFilterChange} className="input-premium" />
                            <input type="date" name="date_to" value={filters.date_to} onChange={handleFilterChange} className="input-premium" />
                        </div>
                    </div>
                    
                    <div className="filter-group">
                        <label>Rango Horario</label>
                        <select name="hour_range" value={filters.hour_range} onChange={handleFilterChange} className="select-premium">
                            <option value="">Todo el día</option>
                            <option value="morning">Mañana (06:00 - 12:00)</option>
                            <option value="afternoon">Tarde (12:00 - 18:00)</option>
                            <option value="night">Noche (18:00 - 00:00)</option>
                            <option value="late_night">Madrugada (00:00 - 06:00)</option>
                        </select>
                    </div>
                    
                    <div className="filter-group">
                        <label>Tipo de Gráfico 3D</label>
                        <select value={chartType} onChange={(e) => setChartType(e.target.value)} className="select-premium">
                            <option value="3D_BAR">3D Barras Extruidas</option>
                            <option value="3D_SCATTER">3D Puntos Dispersión</option>
                            <option value="2D_PIE">2D Gráfica Pastel</option>
                        </select>
                    </div>
                    
                    <div className="filter-group">
                        <label>Modo de Color</label>
                        <select value={colorMode} onChange={(e) => setColorMode(e.target.value)} className="select-premium">
                            <option value="palette">Continuo (Degradado Térmico)</option>
                            <option value="solid">Sólido (Por Categoría)</option>
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Rango de Precios</label>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <input type="number" name="min_price" placeholder="Mín" value={filters.min_price} onChange={handleFilterChange} className="input-premium" />
                            <input type="number" name="max_price" placeholder="Máx" value={filters.max_price} onChange={handleFilterChange} className="input-premium" />
                        </div>
                    </div>

                    {analysisMode === 'ML_PCA' && (
                        <div className="filter-group" style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '10px', borderRadius: '10px', border: '1px solid rgba(16, 185, 129, 0.35)', marginTop: '8px' }}>
                            <label style={{ color: 'var(--manager-text, var(--text-primary))', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span>Número de Perfiles (K)</span>
                                <span style={{ background: '#10b981', color: '#ffffff', padding: '2px 6px', borderRadius: '6px', fontSize: '0.58rem', fontWeight: 700 }}>RECOMENDADO: 4</span>
                            </label>
                            <input 
                                type="number" 
                                name="k_clusters" 
                                value={filters.k_clusters ?? 4} 
                                onChange={handleFilterChange} 
                                className="input-premium" 
                                min="2" max="8"
                                style={{ borderColor: '#10b981', marginTop: '4px' }}
                            />
                            <span style={{ fontSize: '0.68rem', color: 'var(--manager-text-secondary, var(--text-secondary))', marginTop: '4px', lineHeight: '1.35' }}>
                                Define en cuántos grupos quieres dividir a tus clientes. Usa la optimización de Perfiles Ideales si no estás seguro.
                            </span>
                        </div>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '0.5rem' }}>
                        <button 
                            type="button"
                            onClick={() => analysisMode === '3D_EXPLORATION' ? executeAnalysis() : executeMLAnalysis(analysisMode)} 
                            style={{ 
                                background: 'var(--manager-accent, #4f46e5)', 
                                color: '#ffffff', 
                                border: 'none', 
                                minHeight: '44px',
                                padding: '0.75rem', 
                                borderRadius: '10px', 
                                fontWeight: 700, 
                                fontSize: '0.82rem', 
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            APLICAR FILTROS
                        </button>
                        <button 
                            type="button"
                            onClick={handleExportExcel} 
                            style={{ 
                                background: 'var(--manager-card-surface, var(--bg-tertiary))', 
                                color: '#10b981', 
                                border: '1px solid rgba(16, 185, 129, 0.45)', 
                                minHeight: '44px',
                                padding: '0.75rem', 
                                borderRadius: '10px', 
                                fontWeight: 700, 
                                fontSize: '0.82rem', 
                                cursor: 'pointer',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                gap: '8px',
                                transition: 'all 0.2s'
                            }}
                        >
                            <Download size={15} /> EXPORTAR CSV
                        </button>
                    </div>
                </div>
            )}
        </Card>
    );
};

export default BigDataFilters;
