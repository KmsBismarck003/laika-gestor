import React from 'react';
import { Database as DatabaseIcon, Check } from 'lucide-react';
import { Card } from '../../../../components';

const BigDataMetrics = ({ selectedTable, canonicalData }) => {
    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginTop: '0.25rem' }}>
            <Card style={{ 
                padding: '1.5rem', 
                background: 'var(--manager-card-bg, var(--bg-card))', 
                border: '1px solid var(--manager-border, var(--border-color))', 
                borderRadius: '20px', 
                position: 'relative', 
                overflow: 'hidden', 
                boxShadow: '0 8px 24px rgba(0,0,0,0.05)',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <div style={{ position: 'absolute', top: 0, left: 0, width: '5px', height: '100%', background: 'var(--manager-accent, #4f46e5)' }}></div>
                
                <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--manager-text-muted, var(--text-muted))', marginBottom: '8px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    INTELIGENCIA DE NEGOCIO
                </div>
                
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--manager-text, var(--text-primary))', marginBottom: '0.85rem', lineHeight: '1.2' }}>
                    Mapeo de Solidez Geográfica
                </div>
                
                <p style={{ fontSize: '0.88rem', color: 'var(--manager-text-secondary, var(--text-secondary))', lineHeight: '1.6', marginBottom: '1.25rem', flexGrow: 1 }}>
                    Renderizado inmersivo de <b style={{ color: 'var(--manager-text, var(--text-primary))' }}>{selectedTable}</b>. La altimetría refleja el volumen financiero captado y normalizado para los análisis tácticos que has filtrado.
                </p>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--manager-text, var(--text-primary))', background: 'var(--manager-card-surface, var(--bg-tertiary))', padding: '10px 16px', borderRadius: '12px', width: 'fit-content', border: '1px solid var(--manager-border, var(--border-color))' }}>
                    <DatabaseIcon size={16} /> {canonicalData.length} Registros Activos
                </div>
            </Card>

            <Card style={{ 
                padding: '1.6rem', 
                background: 'var(--manager-card-bg, var(--bg-card))', 
                border: '1px solid var(--manager-border, var(--border-color))', 
                borderRadius: '20px', 
                display: 'flex', 
                flexDirection: 'column', 
                justifyContent: 'center', 
                boxShadow: '0 8px 24px rgba(0,0,0,0.05)' 
            }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--manager-text-muted, var(--text-muted))', marginBottom: '8px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    Ingreso Consolidado (Filtro Actual)
                </div>
                
                <div style={{ fontSize: 'clamp(2rem, 3.5vw, 3.1rem)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '1.25rem', color: 'var(--manager-text, var(--text-primary))', display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: '8px', fontVariantNumeric: 'tabular-nums' }}>
                    ${canonicalData.reduce((acc, d) => acc + d.val_num, 0).toLocaleString()} 
                    <span style={{ fontSize: '1.05rem', color: 'var(--manager-text-muted, var(--text-muted))', fontWeight: 600 }}>MXN</span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', borderTop: '1px solid var(--manager-border, var(--border-color))', paddingTop: '1rem', marginTop: 'auto' }}>
                    <div style={{ fontSize: '0.84rem', color: 'var(--manager-text-muted, var(--text-muted))', fontWeight: 500 }}>
                        Pico Máximo: <strong style={{ color: 'var(--manager-text, var(--text-primary))', marginLeft: '6px' }}>{canonicalData[0]?.producto?.substring(0, 30) || '---'}</strong>
                    </div>
                    <div style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10b981', padding: '6px 12px', borderRadius: '10px', fontSize: '0.74rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid rgba(16, 185, 129, 0.35)' }}>
                        <Check size={14} strokeWidth={3}/> VALIDADO
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default BigDataMetrics;
