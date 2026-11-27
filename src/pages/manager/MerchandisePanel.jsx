import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { Button } from '../../components';
import Pagination from '../../components/Pagination/Pagination';
import { merchService } from '../../services/merch.service';
import { getImageUrl } from '../../utils/imageUtils';
import { parseImageList } from './utils/merchFormUtils';
import MerchProductModal from './components/MerchModal/MerchProductModal';
import { Plus, Edit, Trash, ShoppingBag, Tag } from 'lucide-react';
import './MerchandisePanel.css';

const MerchCardImage = ({ src, alt, category }) => {
  const [imgError, setImgError] = useState(false);
  const [prevSrc, setPrevSrc] = useState(src);

  if (prevSrc !== src) {
    setPrevSrc(src);
    setImgError(false);
  }

  const firstImg = parseImageList(src)[0] || null;
  const resolvedUrl = firstImg ? getImageUrl(firstImg) : null;

  if (!resolvedUrl || imgError) {
    return (
      <div className="merch-no-img">
        <div className="merch-fallback-icon-wrap">
          <ShoppingBag size={28} />
        </div>
        <span className="merch-fallback-label">{category || 'Artículo Oficial'}</span>
      </div>
    );
  }

  return (
    <img
      src={resolvedUrl}
      alt={alt || 'Producto'}
      className="merch-img"
      onError={() => setImgError(true)}
      loading="lazy"
    />
  );
};

const MerchandisePanel = ({ eventId, event }) => {
  const { success, error: showError } = useNotification();
  const [merchItems, setMerchItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  const [settings, setSettings] = useState(null);
  const [settingsLoading, setSettingsLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    setSettingsLoading(true);
    try {
      try {
        const sett = await merchService.getSettings(event?.assigned_manager_id || 1);
        setSettings(sett);
      } catch (e) {
        console.warn('Could not fetch merch settings, assuming enabled via contract', e);
        setSettings({ isEnabled: true });
      }

      const items = await merchService.getAllMerchandise(null, null, eventId, null);
      setMerchItems(Array.isArray(items) ? items : []);
    } catch (error) {
      console.error('Error fetching merchandise:', error);
      showError('Error al cargar la mercancía');
    } finally {
      setLoading(false);
      setSettingsLoading(false);
    }
  }, [event?.assigned_manager_id, eventId, showError]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const currentEventList = useMemo(() => {
    if (!eventId) return [];
    return [
      {
        id: Number(eventId),
        name: event?.name || `Evento #${eventId}`,
        merch_enabled: Boolean(event?.merch_enabled ?? true)
      }
    ];
  }, [eventId, event?.name, event?.merch_enabled]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setShowModal(true);
  };

  const handleEditClick = (item) => {
    setEditingItem(item);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingItem(null);
  };

  const handleDeleteClick = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este producto?')) return;
    try {
      await merchService.deleteMerchandise(id);
      success('Producto eliminado correctamente');
      loadData();
    } catch (error) {
      console.error(error);
      showError('Error al eliminar el producto');
    }
  };

  if (settingsLoading) {
    return (
      <div className="merch-empty-state">
        <span>Cargando catálogo de mercancía...</span>
      </div>
    );
  }

  if (!settings?.isEnabled && !event?.merch_enabled) {
    return (
      <div className="merch-notice-box">
        <h3 className="merch-notice-title">Módulo de Mercancía Desactivado</h3>
        <p>Tu paquete actual no tiene habilitada la venta de mercancía para este contrato.</p>
      </div>
    );
  }

  if (!event?.merch_enabled) {
    return (
      <div className="merch-notice-box">
        <h3 className="merch-notice-title">Mercancía no habilitada para este evento</h3>
        <p>Puedes habilitar la mercancía en la pestaña de "Configuración" de este evento.</p>
      </div>
    );
  }

  const totalPages = Math.ceil(merchItems.length / pageSize);
  const paginatedItems = merchItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="merch-panel">
      <div className="merch-header">
        <div>
          <h3 className="merch-header-title">Mercancía Oficial del Evento</h3>
          <p className="merch-header-subtitle">
            Gestiona productos oficiales, souvenirs y artículos disponibles para los asistentes.
          </p>
        </div>
        <Button variant="primary" onClick={handleOpenCreate}>
          <Plus size={16} /> Añadir Producto
        </Button>
      </div>

      {loading ? (
        <div className="merch-empty-state">
          <span>Cargando artículos...</span>
        </div>
      ) : merchItems.length === 0 ? (
        <div className="merch-empty-state">
          <ShoppingBag size={48} style={{ color: 'var(--manager-accent, #6366f1)', opacity: 0.6 }} />
          <span style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--manager-text)' }}>
            No hay productos registrados en este evento aún.
          </span>
          <span style={{ fontSize: '0.88rem', color: 'var(--manager-text-muted)' }}>
            Comienza publicando playeras, gorras, tazas o souvenirs oficiales.
          </span>
          <Button variant="primary" onClick={handleOpenCreate} style={{ marginTop: '0.5rem' }}>
            <Plus size={16} /> Crear Primer Producto
          </Button>
        </div>
      ) : (
        <>
          <div className="merch-grid">
            {paginatedItems.map((item) => {
              const rawImg = item.imageUrl || item.image_url;
              const variantsArr = Array.isArray(item.variants) ? item.variants : [];
              const minPrice =
                variantsArr.length > 0
                  ? Math.min(...variantsArr.map((v) => Number(v.price) || 0))
                  : Number(item.price) || 0;
              const totalStock =
                variantsArr.length > 0
                  ? variantsArr.reduce((acc, v) => acc + (parseInt(v.stock, 10) || 0), 0)
                  : parseInt(item.stock, 10) || 0;
              const status = item.adminStatus || item.admin_status || 'approved';
              const statusClass =
                status === 'approved'
                  ? 'merch-badge-approved'
                  : status === 'rejected'
                    ? 'merch-badge-rejected'
                    : 'merch-badge-pending';

              return (
                <div key={item.id} className="merch-card">
                  <div className="merch-image-wrapper">
                    <div className="merch-card-topbar">
                      <span className="merch-badge-category">
                        <Tag size={10} style={{ display: 'inline', marginRight: '3px' }} />
                        {item.category || 'General'}
                      </span>

                      <span className={`merch-badge-status ${statusClass}`}>
                        {status === 'approved'
                          ? 'Publicado'
                          : status === 'pending_review'
                            ? 'En Revisión'
                            : 'Rechazado'}
                      </span>
                    </div>

                    <MerchCardImage src={rawImg} alt={item.name} category={item.category} />
                  </div>

                  <div className="merch-body">
                    <h4 className="merch-title">{item.name}</h4>
                    <p className="merch-desc">{item.description || 'Sin descripción adicional.'}</p>

                    <div className="merch-meta">
                      <div className="merch-price-group">
                        <span className="merch-currency-symbol">$</span>
                        <span className="merch-price">{minPrice.toFixed(2)}</span>
                      </div>
                      <span className={`merch-stock ${totalStock <= 5 ? 'merch-stock--low' : ''}`}>
                        Stock: {totalStock} uds
                      </span>
                    </div>

                    <div className="merch-actions">
                      <button
                        type="button"
                        className="merch-btn-edit"
                        onClick={() => handleEditClick(item)}
                      >
                        <Edit size={14} /> Editar
                      </button>
                      <button
                        type="button"
                        className="merch-btn-delete"
                        onClick={() => handleDeleteClick(item.id)}
                      >
                        <Trash size={14} /> Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div style={{ marginTop: '2rem' }}>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </>
      )}

      <MerchProductModal
        isOpen={showModal}
        onClose={handleCloseModal}
        editingItem={editingItem}
        myEvents={currentEventList}
        lockedEventId={eventId}
        publishImmediately
        hasGlobalEnabled={Boolean(settings?.isEnabled || event?.merch_enabled)}
        onSaved={loadData}
      />
    </div>
  );
};

export default MerchandisePanel;
