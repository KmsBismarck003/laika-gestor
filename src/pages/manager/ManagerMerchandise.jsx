import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { merchService } from '../../services/merch.service';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { getImageUrl } from '../../utils/imageUtils';
import MerchProductModal from './components/MerchModal/MerchProductModal';
import {
    ArrowLeft,
    Plus,
    Search,
    Calendar,
    Tag,
    ShoppingBag,
    Package,
    Layers,
    Edit,
    Trash2,
    ExternalLink,
    AlertCircle,
    CheckCircle2,
    Clock,
    RotateCcw
} from 'lucide-react';
import './ManagerMerchandise.css';

/**
 * Image component with safe fallback and no raw broken alt text bleeding
 */
const MerchCardImage = ({ src, alt, category }) => {
    const [imgError, setImgError] = useState(false);
    const [prevSrc, setPrevSrc] = useState(src);

    if (prevSrc !== src) {
        setPrevSrc(src);
        setImgError(false);
    }

    const resolvedUrl = src ? getImageUrl(src) : null;

    if (!resolvedUrl || imgError) {
        return (
            <div className="merch-card-fallback">
                <div className="merch-fallback-icon-wrap">
                    <ShoppingBag size={32} />
                </div>
                <span className="merch-fallback-label">{category || 'Artículo Oficial'}</span>
            </div>
        );
    }

    return (
        <img
            src={resolvedUrl}
            alt={alt || 'Producto'}
            className="merch-card-img"
            onError={() => setImgError(true)}
            loading="lazy"
        />
    );
};

const ManagerMerchandise = () => {
    const navigate = useNavigate();
    const { success, error: showError } = useNotification();
    const [merchItems, setMerchItems] = useState([]);
    const [myEvents, setMyEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [settings, setSettings] = useState(null);
    const [settingsLoading, setSettingsLoading] = useState(true);

    // Filters & Search
    const [searchTerm, setSearchTerm] = useState('');
    const [filterEvent, setFilterEvent] = useState('all');
    const [filterCategory, setFilterCategory] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');

    const loadInitialData = useCallback(async () => {
        setLoading(true);
        setSettingsLoading(true);
        try {
            const events = await api.manager.getMyEvents();
            setMyEvents(events || []);

            try {
                const sett = await merchService.getSettings(1);
                setSettings(sett);
            } catch (e) {
                console.warn('Could not fetch merch settings, defaulting to enabled', e);
                setSettings({ is_enabled: true, isEnabled: true });
            }

            const items = await merchService.getAllMerchandise(null, null, null, null);
            setMerchItems(items || []);
        } catch (error) {
            console.error('Error fetching manager merch data:', error);
            showError('Error al cargar la información de mercancía');
        } finally {
            setLoading(false);
            setSettingsLoading(false);
        }
    }, [showError]);

    useEffect(() => {
        let isMounted = true;
        const init = async () => {
            if (isMounted) {
                await loadInitialData();
            }
        };
        init();
        return () => { isMounted = false; };
    }, [loadInitialData]);

    const handleOpenCreateModal = useCallback(() => {
        setEditingItem(null);
        setShowModal(true);
    }, []);

    const handleEditClick = useCallback((item) => {
        setEditingItem(item);
        setShowModal(true);
    }, []);

    const handleCloseModal = useCallback(() => {
        setShowModal(false);
        setEditingItem(null);
    }, []);

    const handleDeleteClick = async (id) => {
        if (!window.confirm('¿Estás seguro de que deseas eliminar este producto del catálogo?')) return;
        try {
            await merchService.deleteMerchandise(id);
            success('Producto eliminado correctamente');
            loadInitialData();
        } catch {
            showError('Error al eliminar el producto');
        }
    };

    /**
     * Resolves event name without ever returning "Evento #undefined"
     */
    const getEventName = (item) => {
        if (item.eventName || item.event_name) return item.eventName || item.event_name;
        if (item.event?.name) return item.event.name;
        const eventId = item.eventId || item.event_id || item.event?.id;
        if (!eventId) return 'General';
        const ev = myEvents.find(e => String(e.id) === String(eventId));
        return ev ? ev.name : `Evento #${eventId}`;
    };

    // Bento KPI stats
    const stats = useMemo(() => {
        const totalProducts = merchItems.length;
        let totalStock = 0;
        let totalVariants = 0;
        const eventIds = new Set();

        merchItems.forEach(item => {
            const evId = item.eventId || item.event_id || item.event?.id;
            if (evId) eventIds.add(String(evId));

            if (item.variants && item.variants.length > 0) {
                totalVariants += item.variants.length;
                totalStock += item.variants.reduce((acc, v) => acc + (parseInt(v.stock, 10) || 0), 0);
            } else {
                totalStock += parseInt(item.stock, 10) || 0;
            }
        });

        return {
            totalProducts,
            totalStock,
            activeEventsCount: eventIds.size,
            totalVariants
        };
    }, [merchItems]);

    // Categories list for filter pills
    const availableCategories = useMemo(() => {
        const cats = new Set(merchItems.map(i => i.category).filter(Boolean));
        return Array.from(cats);
    }, [merchItems]);

    // Filtered items
    const filteredItems = useMemo(() => {
        return merchItems.filter(item => {
            if (searchTerm.trim()) {
                const term = searchTerm.toLowerCase();
                const nameMatch = (item.name || '').toLowerCase().includes(term);
                const descMatch = (item.description || '').toLowerCase().includes(term);
                const catMatch = (item.category || '').toLowerCase().includes(term);
                const skuMatch = item.variants?.some(v => (v.sku || '').toLowerCase().includes(term));
                if (!nameMatch && !descMatch && !catMatch && !skuMatch) return false;
            }

            if (filterEvent !== 'all') {
                const evId = String(item.eventId || item.event_id || item.event?.id || '');
                if (evId !== String(filterEvent)) return false;
            }

            if (filterCategory !== 'all') {
                if ((item.category || '').toLowerCase() !== filterCategory.toLowerCase()) return false;
            }

            if (filterStatus !== 'all') {
                const status = (item.adminStatus || item.admin_status || 'approved').toLowerCase();
                if (status !== filterStatus.toLowerCase()) return false;
            }

            return true;
        });
    }, [merchItems, searchTerm, filterEvent, filterCategory, filterStatus]);

    if (settingsLoading) {
        return (
            <div className="merch-loading-screen">
                <ShoppingBag size={40} className="merch-spinner-icon" />
                <span>Cargando catálogo de mercancía...</span>
            </div>
        );
    }

    const hasGlobalEnabled = settings?.is_enabled || settings?.isEnabled;
    const hasAnyEventEnabled = myEvents.some(ev => ev.merch_enabled);
    const isAllowed = hasGlobalEnabled || hasAnyEventEnabled;

    if (!isAllowed) {
        return (
            <div className="merch-disabled-card">
                <div className="merch-disabled-icon-wrap">
                    <AlertCircle size={48} />
                </div>
                <h3 className="merch-disabled-title">Módulo de Mercancía Desactivado</h3>
                <p className="merch-disabled-text">
                    Tu cuenta no tiene habilitada la venta de souvenirs ni eventos autorizados para este módulo.
                </p>
                <p className="merch-disabled-hint">
                    Por favor contacta al administrador de la plataforma para desbloquear la tienda oficial.
                </p>
            </div>
        );
    }

    return (
        <div className="merch-page">
            {/* TOP NAVIGATION & HEADER */}
            <header className="merch-header">
                <div className="merch-header-main">
                    <button
                        type="button"
                        className="merch-back-btn"
                        onClick={() => navigate(-1)}
                    >
                        <ArrowLeft size={16} />
                        <span>Volver</span>
                    </button>
                    <div>
                        <div className="merch-breadcrumb">
                            <span>Gestión</span>
                            <span className="merch-breadcrumb-sep">/</span>
                            <span>Tienda & Souvenirs</span>
                        </div>
                        <h1 className="merch-title">Constructor de Mercancía</h1>
                        <p className="merch-subtitle">
                            Crea, cotiza y administra el inventario oficial de souvenirs para todos tus eventos.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    className="merch-primary-action-btn"
                    onClick={handleOpenCreateModal}
                >
                    <Plus size={18} />
                    <span>Crear Producto</span>
                </button>
            </header>

            {/* PARTIAL ACCESS NOTICE */}
            {!hasGlobalEnabled && (
                <div className="merch-alert-bento">
                    <div className="merch-alert-icon">
                        <AlertCircle size={20} />
                    </div>
                    <div className="merch-alert-content">
                        <strong className="merch-alert-title">Acceso Parcial por Evento Autorizado</strong>
                        <p className="merch-alert-text">
                            Tu cuenta opera con permisos específicos por evento. Podrás publicar y gestionar inventario únicamente para aquellos eventos que tengan la función de mercancía habilitada por el administrador.
                        </p>
                    </div>
                </div>
            )}

            {/* BENTO KPI ROW */}
            <div className="merch-kpi-grid">
                <div className="merch-kpi-card">
                    <div className="merch-kpi-header">
                        <span className="merch-kpi-label">Total Productos</span>
                        <div className="merch-kpi-icon merch-kpi-icon--purple">
                            <ShoppingBag size={20} />
                        </div>
                    </div>
                    <div className="merch-kpi-value">{stats.totalProducts}</div>
                    <div className="merch-kpi-sub">Artículos catalogados</div>
                </div>

                <div className="merch-kpi-card">
                    <div className="merch-kpi-header">
                        <span className="merch-kpi-label">Stock Total</span>
                        <div className="merch-kpi-icon merch-kpi-icon--green">
                            <Package size={20} />
                        </div>
                    </div>
                    <div className="merch-kpi-value">{stats.totalStock.toLocaleString()}</div>
                    <div className="merch-kpi-sub">Unidades en inventario</div>
                </div>

                <div className="merch-kpi-card">
                    <div className="merch-kpi-header">
                        <span className="merch-kpi-label">Eventos con Tienda</span>
                        <div className="merch-kpi-icon merch-kpi-icon--amber">
                            <Calendar size={20} />
                        </div>
                    </div>
                    <div className="merch-kpi-value">{stats.activeEventsCount}</div>
                    <div className="merch-kpi-sub">Eventos con mercancía activa</div>
                </div>

                <div className="merch-kpi-card">
                    <div className="merch-kpi-header">
                        <span className="merch-kpi-label">Variantes Totales</span>
                        <div className="merch-kpi-icon merch-kpi-icon--blue">
                            <Layers size={20} />
                        </div>
                    </div>
                    <div className="merch-kpi-value">{stats.totalVariants}</div>
                    <div className="merch-kpi-sub">Combinaciones de tallas/SKU</div>
                </div>
            </div>

            {/* TOOLBAR: SEARCH & FILTERS */}
            <div className="merch-toolbar">
                <div className="merch-search-box">
                    <Search size={18} className="merch-search-icon" />
                    <input
                        type="text"
                        placeholder="Buscar por producto, descripción o categoría..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="merch-search-input"
                    />
                    {searchTerm && (
                        <button
                            type="button"
                            className="merch-search-clear"
                            onClick={() => setSearchTerm('')}
                        >
                            <X size={14} />
                        </button>
                    )}
                </div>

                <div className="merch-filters-group">
                    <select
                        value={filterEvent}
                        onChange={(e) => setFilterEvent(e.target.value)}
                        className="merch-filter-select"
                    >
                        <option value="all">Todos los Eventos ({myEvents.length})</option>
                        {myEvents.map(ev => (
                            <option key={ev.id} value={ev.id}>{ev.name}</option>
                        ))}
                    </select>

                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="merch-filter-select"
                    >
                        <option value="all">Todos los Estados</option>
                        <option value="approved">Aprobados</option>
                        <option value="pending_review">En Revisión</option>
                        <option value="rejected">Rechazados</option>
                    </select>

                    {(searchTerm || filterEvent !== 'all' || filterCategory !== 'all' || filterStatus !== 'all') && (
                        <button
                            type="button"
                            className="merch-reset-filter-btn"
                            onClick={() => {
                                setSearchTerm('');
                                setFilterEvent('all');
                                setFilterCategory('all');
                                setFilterStatus('all');
                            }}
                            title="Restablecer filtros"
                        >
                            <RotateCcw size={14} />
                            <span>Limpiar</span>
                        </button>
                    )}
                </div>
            </div>

            {/* CATEGORY PILL CHIPS */}
            {availableCategories.length > 0 && (
                <div className="merch-category-pills">
                    <button
                        type="button"
                        className={`merch-cat-pill ${filterCategory === 'all' ? 'merch-cat-pill--active' : ''}`}
                        onClick={() => setFilterCategory('all')}
                    >
                        Todos ({merchItems.length})
                    </button>
                    {availableCategories.map(cat => {
                        const count = merchItems.filter(i => (i.category || '').toLowerCase() === cat.toLowerCase()).length;
                        return (
                            <button
                                key={cat}
                                type="button"
                                className={`merch-cat-pill ${filterCategory.toLowerCase() === cat.toLowerCase() ? 'merch-cat-pill--active' : ''}`}
                                onClick={() => setFilterCategory(cat)}
                            >
                                {cat} ({count})
                            </button>
                        );
                    })}
                </div>
            )}

            {/* CATALOG CONTENT */}
            {loading ? (
                <div className="merch-empty-state">
                    <ShoppingBag size={48} className="merch-spinner-icon" />
                    <span>Cargando productos oficiales...</span>
                </div>
            ) : merchItems.length === 0 ? (
                <div className="merch-empty-state">
                    <div className="merch-empty-icon-wrap">
                        <ShoppingBag size={48} />
                    </div>
                    <h3 className="merch-empty-title">No hay productos en tu catálogo aún</h3>
                    <p className="merch-empty-text">
                        Comienza publicando playeras, gorras, tazas, posters o artículos oficiales para los asistentes de tus eventos.
                    </p>
                    <button
                        type="button"
                        className="merch-primary-action-btn"
                        onClick={handleOpenCreateModal}
                    >
                        <Plus size={18} />
                        <span>Crear mi primer producto</span>
                    </button>
                </div>
            ) : filteredItems.length === 0 ? (
                <div className="merch-empty-state">
                    <Search size={44} style={{ opacity: 0.4 }} />
                    <h3 className="merch-empty-title">Sin resultados coincidentes</h3>
                    <p className="merch-empty-text">
                        No se encontraron productos con los criterios de búsqueda seleccionados.
                    </p>
                    <button
                        type="button"
                        className="merch-reset-filter-btn merch-reset-filter-btn--lg"
                        onClick={() => {
                            setSearchTerm('');
                            setFilterEvent('all');
                            setFilterCategory('all');
                            setFilterStatus('all');
                        }}
                    >
                        <RotateCcw size={16} />
                        <span>Restablecer Filtros</span>
                    </button>
                </div>
            ) : (
                <div className="merch-grid">
                    {filteredItems.map(item => {
                        const rawImg = item.imageUrl || item.image_url;
                        const firstImg = rawImg ? rawImg.split(',')[0].trim() : null;
                        const eventId = item.eventId || item.event_id || item.event?.id;
                        const eventName = getEventName(item);
                        const status = (item.adminStatus || item.admin_status || 'approved').toLowerCase();

                        // Price calculation
                        const priceMin = item.variants && item.variants.length > 0
                            ? Math.min(...item.variants.map(v => parseFloat(v.price) || 0))
                            : (parseFloat(item.price) || 0);

                        // Stock calculation
                        const totalStock = item.variants && item.variants.length > 0
                            ? item.variants.reduce((acc, v) => acc + (parseInt(v.stock, 10) || 0), 0)
                            : (parseInt(item.stock, 10) || 0);

                        const formattedPrice = new Intl.NumberFormat('es-MX', {
                            style: 'currency',
                            currency: 'MXN',
                            minimumFractionDigits: 2
                        }).format(priceMin);

                        return (
                            <article key={item.id} className="merch-item-card">
                                {/* CARD MEDIA WRAPPER */}
                                <div className="merch-item-image-wrapper">
                                    <div className="merch-card-topbar">
                                        <span className="merch-badge-category">
                                            <Tag size={11} />
                                            <span>{item.category || 'General'}</span>
                                        </span>

                                        <span className={`merch-badge-status merch-badge-status--${status}`}>
                                            {status === 'approved' && (
                                                <>
                                                    <CheckCircle2 size={11} />
                                                    <span>Aprobado</span>
                                                </>
                                            )}
                                            {status === 'pending_review' && (
                                                <>
                                                    <Clock size={11} />
                                                    <span>En Revisión</span>
                                                </>
                                            )}
                                            {status === 'rejected' && (
                                                <>
                                                    <AlertCircle size={11} />
                                                    <span>Rechazado</span>
                                                </>
                                            )}
                                            {!['approved', 'pending_review', 'rejected'].includes(status) && (
                                                <span>{status}</span>
                                            )}
                                        </span>
                                    </div>

                                    <MerchCardImage
                                        src={firstImg}
                                        alt={item.name}
                                        category={item.category}
                                    />
                                </div>

                                {/* CARD BODY */}
                                <div className="merch-item-body">
                                    {/* Event Badge */}
                                    <div className="merch-item-event-badge" title={`Evento: ${eventName}`}>
                                        <Calendar size={13} />
                                        <span className="merch-event-label">{eventName}</span>
                                    </div>

                                    <h3 className="merch-item-name" title={item.name}>{item.name}</h3>
                                    <p className="merch-item-desc" title={item.description}>
                                        {item.description || 'Sin descripción adicional proporcionada.'}
                                    </p>

                                    {/* Price & Stock Bento Block */}
                                    <div className="merch-item-metrics">
                                        <div className="merch-metric-price-wrap">
                                            <span className="merch-metric-label">Precio</span>
                                            <span className="merch-metric-price">{formattedPrice}</span>
                                        </div>

                                        <div className="merch-metric-stock-wrap">
                                            <span className="merch-metric-label">Inventario</span>
                                            <span className={`merch-stock-badge ${totalStock === 0 ? 'merch-stock-badge--out' : totalStock <= 10 ? 'merch-stock-badge--low' : 'merch-stock-badge--ok'}`}>
                                                {totalStock} {totalStock === 1 ? 'pza' : 'pzas'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Variant pill if available */}
                                    {item.variants && item.variants.length > 0 && (
                                        <div className="merch-variants-pill-row">
                                            <span className="merch-variant-count-tag">
                                                <Layers size={11} />
                                                {item.variants.length} {item.variants.length === 1 ? 'variante' : 'variantes de tallas'}
                                            </span>
                                        </div>
                                    )}

                                    {/* ACTIONS */}
                                    <div className="merch-item-actions">
                                        <button
                                            type="button"
                                            className="merch-action-btn merch-action-btn--edit"
                                            onClick={() => handleEditClick(item)}
                                        >
                                            <Edit size={14} />
                                            <span>Editar</span>
                                        </button>
                                        <button
                                            type="button"
                                            className="merch-action-btn merch-action-btn--delete"
                                            onClick={() => handleDeleteClick(item.id)}
                                        >
                                            <Trash2 size={14} />
                                            <span>Eliminar</span>
                                        </button>
                                    </div>

                                    {eventId && (
                                        <button
                                            type="button"
                                            className="merch-action-btn merch-action-btn--link"
                                            onClick={() => navigate(`/events/manage/${eventId}?tab=merch`)}
                                        >
                                            <span>Ver en Evento</span>
                                            <ExternalLink size={13} />
                                        </button>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {/* CREATE / EDIT MODAL (Modular 5-Layer Bento) */}
            <MerchProductModal
                isOpen={showModal}
                onClose={handleCloseModal}
                editingItem={editingItem}
                myEvents={myEvents}
                hasGlobalEnabled={Boolean(hasGlobalEnabled)}
                onSaved={loadInitialData}
            />
        </div>
    );
};

export default ManagerMerchandise;
