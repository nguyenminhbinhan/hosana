import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import env from '../config/env';
import { getSafeUrl } from '../utils/safeUrl';

function formatUsedInEntry(entry) {
  if (!entry) return 'Nội dung đang sử dụng';
  if (typeof entry === 'string') return entry;
  const section = entry.section || entry.type || entry.collection || '';
  const title = entry.title || entry.name || entry.label || entry.id || '';
  const field = entry.field ? ` (${entry.field})` : '';
  return [section, title].filter(Boolean).join(': ') + field || JSON.stringify(entry);
}

export default function CloudinaryPicker({ currentUrl = '', onSelect, onClose }) {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const canDeleteMedia = isSuperAdmin || user?.role === 'editor';

  const [tab, setTab] = useState('gallery'); // 'gallery' | 'upload' | 'url'
  const [items, setItems] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [deleteConflict, setDeleteConflict] = useState(null); // { item, usedIn, message }
  const [search, setSearch] = useState('');
  const [manualUrl, setManualUrl] = useState(currentUrl || '');
  const [selectedUrl, setSelectedUrl] = useState(currentUrl || '');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const loadGallery = useCallback(async () => {
    setLoadingList(true);
    setFeedback({ type: '', message: '' });
    try {
      const list = await api.listMedia();
      setItems(list);
    } catch (err) {
      setFeedback({
        type: 'danger',
        message: err.message || 'Không tải được danh sách ảnh từ Cloudinary.'
      });
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setFeedback({ type: '', message: '' });
    try {
      const uploaded = await api.uploadMediaFile(file);
      if (!uploaded?.url) {
        throw new Error('Máy chủ không trả về đường dẫn ảnh hợp lệ.');
      }
      setSelectedUrl(uploaded.url);
      setManualUrl(uploaded.url);
      setFeedback({
        type: 'success',
        message: `Đã tải ảnh lên thư mục "${env.cloudinaryFolder}" thành công!`
      });
      await loadGallery();
      if (onSelect) {
        onSelect(uploaded.url);
      }
    } catch (err) {
      setFeedback({
        type: 'danger',
        message: err.message || 'Tải ảnh lên Cloudinary thất bại.'
      });
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleDeleteMedia = async (item, force = false) => {
    if (!item?.publicId) return;
    if (!force && !window.confirm(`Xóa ảnh "${item.publicId}" khỏi Cloudinary?`)) {
      return;
    }

    setDeletingId(item.publicId);
    setFeedback({ type: '', message: '' });
    try {
      await api.deleteMedia(item.publicId, force);
      setDeleteConflict(null);
      setItems((prev) => prev.filter((x) => x.publicId !== item.publicId));
      if (selectedUrl === getSafeUrl(item.url)) {
        setSelectedUrl('');
      }
      setFeedback({
        type: 'success',
        message: `Đã xóa ảnh "${item.publicId}" khỏi thư viện.`
      });
    } catch (err) {
      if (err.status === 409) {
        const usedIn = err.data?.usedIn || err.data?.data?.usedIn || [];
        setDeleteConflict({
          item,
          usedIn: Array.isArray(usedIn) ? usedIn : [usedIn].filter(Boolean),
          message:
            err.message || 'Ảnh này đang được sử dụng trong nội dung CMS của Hosana Studio.'
        });
      } else {
        setFeedback({
          type: 'danger',
          message: err.message || 'Không thể xóa ảnh trên Cloudinary.'
        });
      }
    } finally {
      setDeletingId('');
    }
  };

  const filteredItems = items.filter((item) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      item.publicId.toLowerCase().includes(q) ||
      item.url.toLowerCase().includes(q)
    );
  });

  return (
    <div className="stage-modal-backdrop" onClick={onClose}>
      <div
        className="stage-modal-dialog p-4"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Trình chọn hình ảnh Cloudinary"
      >
        <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
          <div>
            <span className="stage-kicker mb-2">
              <i className="bi bi-cloud-check" />
              Cloudinary · {env.cloudinaryFolder}
            </span>
            <h4 className="font-display fs-3 text-ivory mb-0">
              Thư viện &amp; Tải ảnh sân khấu
            </h4>
          </div>
          <button
            type="button"
            className="btn btn-stage-outline btn-sm"
            onClick={onClose}
            aria-label="Đóng"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        {/* Current Selected Thumbnail */}
        {getSafeUrl(selectedUrl) && (
          <div
            className="d-flex align-items-center gap-3 p-2 px-3 rounded-3 mb-3"
            style={{
              background: 'rgba(247, 198, 94, 0.08)',
              border: '1px solid rgba(247, 198, 94, 0.28)'
            }}
          >
            <img
              src={getSafeUrl(selectedUrl)}
              alt="Ảnh đang chọn"
              className="rounded-2"
              style={{ width: '54px', height: '42px', objectFit: 'cover' }}
            />
            <div className="flex-grow-1 overflow-hidden">
              <div className="small text-gold fw-semibold">Ảnh đang chọn</div>
              <div className="small text-stage-muted text-truncate font-mono">
                {getSafeUrl(selectedUrl)}
              </div>
            </div>
            {onSelect && (
              <button
                type="button"
                className="btn btn-gold btn-sm flex-shrink-0"
                onClick={() => onSelect(getSafeUrl(selectedUrl))}
              >
                Dùng ảnh này
              </button>
            )}
          </div>
        )}

        {/* Mode Tabs */}
        <div className="stage-filter-pills mb-3">
          <button
            type="button"
            className={`stage-filter-btn ${tab === 'gallery' ? 'active' : ''}`}
            onClick={() => setTab('gallery')}
          >
            <i className="bi bi-grid me-2" />
            Thư viện ({items.length})
          </button>
          <button
            type="button"
            className={`stage-filter-btn ${tab === 'upload' ? 'active' : ''}`}
            onClick={() => setTab('upload')}
          >
            <i className="bi bi-cloud-upload me-2" />
            Tải ảnh mới
          </button>
          <button
            type="button"
            className={`stage-filter-btn ${tab === 'url' ? 'active' : ''}`}
            onClick={() => setTab('url')}
          >
            <i className="bi bi-link-45deg me-2" />
            Nhập URL trực tiếp
          </button>
        </div>

        {feedback.message && (
          <div className={`alert alert-${feedback.type} py-2 small mb-3`}>
            {feedback.message}
          </div>
        )}

        {/* 409 Conflict usedIn inline warning box */}
        {deleteConflict && (
          <div
            className="p-3 rounded-3 mb-3"
            role="alert"
            style={{
              background: 'rgba(239, 43, 79, 0.12)',
              border: '1px solid rgba(239, 43, 79, 0.45)'
            }}
          >
            <div className="d-flex align-items-start gap-2 mb-2">
              <i className="bi bi-exclamation-octagon-fill text-crimson fs-5" />
              <div className="flex-grow-1">
                <div className="fw-semibold text-ivory">
                  Không thể xóa ngay ảnh đang được sử dụng
                </div>
                <div className="small text-stage-muted">
                  {deleteConflict.message} (
                  <span className="font-mono text-gold">{deleteConflict.item.publicId}</span>)
                </div>
              </div>
            </div>

            {deleteConflict.usedIn.length > 0 && (
              <div className="small mb-3 ps-4">
                <div className="text-gold fw-semibold mb-1">Đang được gắn tại:</div>
                <ul className="mb-0 ps-3 text-ivory">
                  {deleteConflict.usedIn.map((entry, idx) => (
                    <li key={idx}>{formatUsedInEntry(entry)}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="d-flex flex-wrap justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-stage-outline btn-sm"
                onClick={() => setDeleteConflict(null)}
                disabled={Boolean(deletingId)}
              >
                Hủy
              </button>
              {isSuperAdmin && (
                <button
                  type="button"
                  className="btn btn-crimson btn-sm"
                  onClick={() => handleDeleteMedia(deleteConflict.item, true)}
                  disabled={deletingId === deleteConflict.item.publicId}
                >
                  <i className="bi bi-trash-fill me-1" />
                  {deletingId === deleteConflict.item.publicId
                    ? 'Đang xóa...'
                    : 'Vẫn xóa (Force)'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Tab 1: Gallery */}
        {tab === 'gallery' && (
          <div>
            <div className="d-flex gap-2 mb-3">
              <input
                type="search"
                className="form-control form-control-sm"
                placeholder="Tìm theo tên file / public_id..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-stage-outline btn-sm flex-shrink-0"
                onClick={loadGallery}
                disabled={loadingList}
              >
                <i className="bi bi-arrow-clockwise me-1" />
                Làm mới
              </button>
            </div>

            {loadingList ? (
              <div className="text-center py-5 text-stage-muted">
                <div className="spinner-border text-warning mb-2" role="status" />
                <div className="small">Đang tải ảnh từ Cloudinary ({env.cloudinaryFolder})...</div>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="text-center py-5 border rounded-4 border-secondary border-opacity-25">
                <i className="bi bi-images fs-1 text-stage-muted d-block mb-2" />
                <p className="text-stage-muted small mb-3">
                  Chưa có ảnh phù hợp trong thư mục <code>{env.cloudinaryFolder}</code>.
                </p>
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  onClick={() => setTab('upload')}
                >
                  Tải ảnh đầu tiên lên
                </button>
              </div>
            ) : (
              <div className="row g-3" style={{ maxHeight: '360px', overflowY: 'auto' }}>
                {filteredItems.map((item) => {
                  const safeItemUrl = getSafeUrl(item.url);
                  if (!safeItemUrl) return null;
                  const isSelected = selectedUrl === safeItemUrl;
                  const isDeleting = deletingId === item.publicId;
                  return (
                    <div className="col-6 col-sm-4 col-md-3" key={item.publicId || safeItemUrl}>
                      <div className="d-flex flex-column h-100">
                        <button
                          type="button"
                          className="w-100 text-start p-0 border-0 bg-transparent"
                          onClick={() => {
                            setSelectedUrl(safeItemUrl);
                            setManualUrl(safeItemUrl);
                            if (onSelect) onSelect(safeItemUrl);
                          }}
                        >
                          <div
                            className="rounded-3 overflow-hidden position-relative"
                            style={{
                              border: isSelected
                                ? '2px solid #f7c65e'
                                : '1px solid rgba(247, 244, 238, 0.14)',
                              background: '#0d0d11',
                              aspectRatio: '4 / 3'
                            }}
                          >
                            <img
                              src={safeItemUrl}
                              alt={item.publicId}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            {isSelected && (
                              <span className="position-absolute top-0 end-0 m-1 badge bg-warning text-dark">
                                <i className="bi bi-check-lg" />
                              </span>
                            )}
                          </div>
                          <div
                            className="small text-stage-muted text-truncate mt-1 font-mono"
                            style={{ fontSize: '0.7rem' }}
                          >
                            {item.publicId || 'cloudinary-asset'}
                          </div>
                        </button>

                        {canDeleteMedia && item.publicId && (
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm mt-1 py-0 px-2 d-inline-flex align-items-center justify-content-center gap-1"
                            style={{ fontSize: '0.72rem' }}
                            disabled={isDeleting}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteMedia(item, false);
                            }}
                          >
                            <i className="bi bi-trash" />
                            <span>{isDeleting ? 'Đang xóa...' : 'Xóa ảnh'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Upload New File */}
        {tab === 'upload' && (
          <div
            className="p-4 text-center rounded-4"
            style={{
              border: '1px dashed rgba(247, 198, 94, 0.45)',
              background: 'rgba(247, 198, 94, 0.04)'
            }}
          >
            <i className="bi bi-cloud-arrow-up fs-1 text-gold d-block mb-2" />
            <h5 className="font-display fs-4 text-ivory mb-1">
              Tải ảnh trực tiếp lên Cloudinary
            </h5>
            <p className="small text-stage-muted mb-3">
              Ảnh sẽ được lưu vào thư mục <code>{env.cloudinaryFolder}</code> thông qua endpoint bảo
              mật của backend.
            </p>
            <label className="btn btn-gold">
              {uploading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Đang tải ảnh lên...
                </>
              ) : (
                <>
                  <i className="bi bi-folder2-open me-2" />
                  Chọn tệp hình ảnh (JPG, PNG, WEBP)
                </>
              )}
              <input
                type="file"
                accept="image/*"
                className="d-none"
                disabled={uploading}
                onChange={handleFileChange}
              />
            </label>
          </div>
        )}

        {/* Tab 3: Direct URL */}
        {tab === 'url' && (
          <div>
            <label className="form-label">Đường dẫn hình ảnh trực tiếp (URL)</label>
            <div className="d-flex gap-2 mb-3">
              <input
                type="url"
                className="form-control"
                value={manualUrl}
                onChange={(e) => {
                  setManualUrl(e.target.value);
                  setSelectedUrl(e.target.value);
                }}
                placeholder="https://res.cloudinary.com/..."
              />
              {onSelect && (
                <button
                  type="button"
                  className="btn btn-gold flex-shrink-0"
                  disabled={!getSafeUrl(manualUrl)}
                  onClick={() => {
                    const safe = getSafeUrl(manualUrl);
                    if (!safe) {
                      setFeedback({
                        type: 'danger',
                        message:
                          'URL không hợp lệ. Chỉ chấp nhận http://, https:// hoặc đường dẫn /...'
                      });
                      return;
                    }
                    onSelect(safe);
                  }}
                >
                  Xác nhận
                </button>
              )}
            </div>
            {manualUrl.trim() && !getSafeUrl(manualUrl) && (
              <div className="alert alert-danger py-2 small mb-2">
                URL không hợp lệ hoặc không an toàn. Chỉ chấp nhận http://, https:// hoặc đường dẫn
                tương đối bắt đầu bằng /.
              </div>
            )}
            {getSafeUrl(manualUrl) && (
              <div className="rounded-3 overflow-hidden border border-secondary border-opacity-25 text-center p-2 bg-black bg-opacity-50">
                <img
                  src={getSafeUrl(manualUrl)}
                  alt="Xem trước URL"
                  style={{ maxHeight: '220px', maxWidth: '100%', objectFit: 'contain' }}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
