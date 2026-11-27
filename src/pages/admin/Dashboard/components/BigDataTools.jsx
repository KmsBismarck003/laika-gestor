import React from 'react';
import { Settings, ChevronDown, Palette, Eye, Database as DatabaseIcon } from 'lucide-react';
import { Card } from '../../../../components';

const BigDataTools = ({
    openColorPanel,
    setOpenColorPanel,
    colorPalette,
    setColorPalette,
    palettes,
    openMetricsPanel,
    setOpenMetricsPanel,
    hMult, setHMult,
    barWidth, setBarWidth,
    markerSize, setMarkerSize,
    customColor, setCustomColor,
    opacity, setOpacity,
    buildingShape, setBuildingShape,
    isWireframe, setIsWireframe,
    openLogPanel, setOpenLogPanel,
    canonicalData
}) => {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Esquema de Color */}
            <Card style={{ 
                padding: openColorPanel ? '1.35rem' : '1rem 1.2rem', 
                background: 'var(--manager-card-bg, var(--bg-card))', 
                border: '1px solid var(--manager-border, var(--border-color))', 
                boxShadow: '0 4px 20px rgba(0,0,0,0.05)', 
                borderRadius: '16px', 
                transition: 'all 0.3s ease',
                overflow: 'hidden'
            }}>
                <button 
                    type="button"
                    onClick={() => setOpenColorPanel(v => !v)} 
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
                        marginBottom: openColorPanel ? '1rem' : '0'
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ background: 'var(--manager-card-surface, var(--bg-tertiary))', border: '1px solid var(--manager-border, var(--border-color))', padding: '7px', borderRadius: '9px', color: 'var(--manager-text, var(--text-primary))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Palette size={16} />
                        </div>
                        <h3 style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--manager-text, var(--text-primary))', margin: 0, letterSpacing: '0.03em' }}>ESQUEMA DE COLOR</h3>
                    </div>
                    <ChevronDown size={18} style={{ color: 'var(--manager-text-muted, var(--text-muted))', transform: openColorPanel ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease' }} />
                </button>
                
                {openColorPanel && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        {Object.keys(palettes).map(p => (
                            <button 
                                key={p} 
                                type="button"
                                onClick={() => setColorPalette(p)} 
                                style={{
                                    background: colorPalette === p ? 'var(--manager-accent, #4f46e5)' : 'var(--manager-card-surface, var(--bg-tertiary))',
                                    color: colorPalette === p ? '#ffffff' : 'var(--manager-text-secondary, var(--text-secondary))',
                                    border: colorPalette === p ? '1px solid var(--manager-accent, #4f46e5)' : '1px solid var(--manager-border, var(--border-color))',
                                    minHeight: '44px',
                                    padding: '0.65rem 0.5rem',
                                    borderRadius: '10px',
                                    fontWeight: 700,
                                    fontSize: '0.78rem',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    textTransform: 'capitalize'
                                }}
                            >
                                {p}
                            </button>
                        ))}
                    </div>
                )}
            </Card>

            {/* Configuración 3D */}
            <Card style={{ 
                padding: openMetricsPanel ? '1.35rem' : '1rem 1.2rem', 
                background: 'var(--manager-card-bg, var(--bg-card))', 
                border: '1px solid var(--manager-border, var(--border-color))', 
                boxShadow: '0 4px 20px rgba(0,0,0,0.05)', 
                borderRadius: '16px', 
                transition: 'all 0.3s ease',
                overflow: 'hidden'
            }}>
                <button 
                    type="button"
                    onClick={() => setOpenMetricsPanel(v => !v)} 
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
                        marginBottom: openMetricsPanel ? '1.25rem' : '0'
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ background: 'var(--manager-card-surface, var(--bg-tertiary))', border: '1px solid var(--manager-border, var(--border-color))', padding: '7px', borderRadius: '9px', color: 'var(--manager-text, var(--text-primary))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Settings size={16} />
                        </div>
                        <h3 style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--manager-text, var(--text-primary))', margin: 0, letterSpacing: '0.03em' }}>CONFIGURACIÓN 3D</h3>
                    </div>
                    <ChevronDown size={18} style={{ color: 'var(--manager-text-muted, var(--text-muted))', transform: openMetricsPanel ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease' }} />
                </button>
                
                {openMetricsPanel && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                        <div className="slider-group">
                            <div className="slider-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--manager-text-secondary, var(--text-secondary))' }}>Altura (Z)</label>
                                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--manager-text, var(--text-primary))', background: 'var(--manager-card-surface, var(--bg-tertiary))', border: '1px solid var(--manager-border, var(--border-color))', padding: '2px 8px', borderRadius: '6px' }}>{hMult}x</span>
                            </div>
                            <input type="range" min="0.5" max="5" step="0.1" value={hMult} onChange={(e) => setHMult(parseFloat(e.target.value))} className="slider-premium" />
                        </div>
                        
                        <div className="slider-group">
                            <div className="slider-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--manager-text-secondary, var(--text-secondary))' }}>Ancho Base</label>
                                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--manager-text, var(--text-primary))', background: 'var(--manager-card-surface, var(--bg-tertiary))', border: '1px solid var(--manager-border, var(--border-color))', padding: '2px 8px', borderRadius: '6px' }}>{barWidth}</span>
                            </div>
                            <input type="range" min="0.05" max="0.5" step="0.01" value={barWidth} onChange={(e) => setBarWidth(parseFloat(e.target.value))} className="slider-premium" />
                        </div>
                        
                        <div className="slider-group">
                            <div className="slider-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--manager-text-secondary, var(--text-secondary))' }}>Tamaño Puntos</label>
                                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--manager-text, var(--text-primary))', background: 'var(--manager-card-surface, var(--bg-tertiary))', border: '1px solid var(--manager-border, var(--border-color))', padding: '2px 8px', borderRadius: '6px' }}>{markerSize}px</span>
                            </div>
                            <input type="range" min="4" max="24" step="1" value={markerSize} onChange={(e) => setMarkerSize(parseInt(e.target.value))} className="slider-premium" />
                        </div>
                        
                        <div className="slider-group">
                            <div className="slider-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--manager-text-secondary, var(--text-secondary))' }}>Opacidad</label>
                                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--manager-text, var(--text-primary))', background: 'var(--manager-card-surface, var(--bg-tertiary))', border: '1px solid var(--manager-border, var(--border-color))', padding: '2px 8px', borderRadius: '6px' }}>{Math.round(opacity * 100)}%</span>
                            </div>
                            <input type="range" min="0.1" max="1" step="0.05" value={opacity} onChange={(e) => setOpacity(parseFloat(e.target.value))} className="slider-premium" />
                        </div>
                        
                        <div className="slider-group" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexDirection: 'row' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--manager-text-secondary, var(--text-secondary))' }}>Color Custom</label>
                            <input type="color" value={customColor} onChange={(e) => setCustomColor(e.target.value)} style={{ padding: 0, border: 'none', width: '36px', height: '36px', borderRadius: '8px', cursor: 'pointer', background: 'transparent' }} />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '8px', marginTop: '0.5rem' }}>
                            <select 
                                className="select-premium" 
                                value={buildingShape} 
                                onChange={(e) => setBuildingShape(e.target.value)}
                                style={{ padding: '0.55rem', fontSize: '0.78rem' }}
                            >
                                <option value="cube">Cubos</option>
                                <option value="pyramid">Pirámides</option>
                                <option value="points">Puntos</option>
                            </select>
                            <button 
                                type="button"
                                onClick={() => setIsWireframe(!isWireframe)} 
                                style={{
                                    background: isWireframe ? 'var(--manager-accent, #4f46e5)' : 'var(--manager-card-surface, var(--bg-tertiary))',
                                    color: isWireframe ? '#ffffff' : 'var(--manager-text-secondary, var(--text-secondary))',
                                    border: isWireframe ? '1px solid var(--manager-accent, #4f46e5)' : '1px solid var(--manager-border, var(--border-color))',
                                    minHeight: '44px',
                                    padding: '0.6rem',
                                    borderRadius: '10px',
                                    fontWeight: 700,
                                    fontSize: '0.78rem',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '6px',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <Eye size={14}/> {isWireframe ? 'Boceto' : 'Sólido'}
                            </button>
                        </div>
                    </div>
                )}
            </Card>

            {/* Log de Tectónico */}
            <Card style={{ 
                padding: openLogPanel ? '0' : '1rem 1.2rem', 
                background: 'var(--manager-card-bg, var(--bg-card))', 
                border: '1px solid var(--manager-border, var(--border-color))', 
                boxShadow: '0 4px 20px rgba(0,0,0,0.05)', 
                borderRadius: '16px', 
                transition: 'all 0.3s ease',
                overflow: 'hidden',
                flexGrow: 0
            }}>
                <button 
                    type="button"
                    onClick={() => setOpenLogPanel(v => !v)} 
                    style={{ 
                        width: '100%', 
                        minHeight: '44px',
                        background: 'transparent', 
                        border: 'none', 
                        borderBottom: openLogPanel ? '1px solid var(--manager-border, var(--border-color))' : 'none',
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between', 
                        padding: openLogPanel ? '1rem 1.35rem' : '0', 
                        cursor: 'pointer'
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ background: 'var(--manager-card-surface, var(--bg-tertiary))', border: '1px solid var(--manager-border, var(--border-color))', padding: '7px', borderRadius: '9px', color: 'var(--manager-text, var(--text-primary))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <DatabaseIcon size={16} />
                        </div>
                        <h3 style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--manager-text, var(--text-primary))', margin: 0, letterSpacing: '0.03em' }}>LOG DE EVENTOS</h3>
                    </div>
                    <ChevronDown size={18} style={{ color: 'var(--manager-text-muted, var(--text-muted))', transform: openLogPanel ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease' }} />
                </button>
                
                {openLogPanel && (
                    <div style={{ maxHeight: '220px', overflowY: 'auto', padding: '0.5rem 1rem' }}>
                        {canonicalData.slice(0, 20).map((d, i) => (
                            <div key={i} style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                padding: '0.75rem 0.5rem', 
                                borderBottom: '1px solid var(--manager-border-subtle, var(--border-color))',
                                transition: 'background 0.2s',
                                borderRadius: '8px'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.background = 'var(--manager-card-hover)'}
                            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                            >
                                <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--manager-text-muted, var(--text-muted))', width: '24px', fontVariantNumeric: 'tabular-nums' }}>{(i+1).toString().padStart(2, '0')}</span>
                                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--manager-text-secondary, var(--text-secondary))', flexGrow: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', paddingRight: '10px' }}>{d.producto}</span>
                                <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--manager-text, var(--text-primary))', fontVariantNumeric: 'tabular-nums' }}>${d.val_num.toLocaleString()}</span>
                            </div>
                        ))}
                        {canonicalData.length === 0 && (
                            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--manager-text-muted, var(--text-muted))', fontSize: '0.8rem', fontWeight: 600 }}>Sin datos coincidentes</div>
                        )}
                    </div>
                )}
            </Card>
        </div>
    );
};

export default BigDataTools;
