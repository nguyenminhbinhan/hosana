import { lazy, Suspense, useState } from 'react';
import env from '../config/env';
import { getSafeUrl } from '../utils/safeUrl';

const CloudinaryPicker = lazy(() => import('./CloudinaryPicker'));

export function CloudinaryImageField({
  label = 'Hình ảnh',
  value = '',
  onChange,
  placeholder = 'https://res.cloudinary.com/... hoặc chọn từ Cloudinary'
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mb-3">
      <label className="form-label d-flex justify-content-between align-items-center">
        <span>{label}</span>
        <span className="font-mono text-gold" style={{ fontSize: '0.72rem' }}>
          folder: {env.cloudinaryFolder}
        </span>
      </label>

      <div className="d-flex flex-column flex-sm-row gap-2 align-items-stretch align-items-sm-center">
        <div
          className="rounded-3 border overflow-hidden d-flex align-items-center justify-content-center flex-shrink-0"
          style={{
            width: '68px',
            height: '52px',
            borderColor: 'rgba(247, 198, 94, 0.35)',
            background: '#0d0d11'
          }}
        >
          {getSafeUrl(value) ? (
            <img
              src={getSafeUrl(value)}
              alt="Xem trước"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <i className="bi bi-image text-stage-muted" />
          )}
        </div>

        <input
          type="url"
          className="form-control"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />

        <button
          type="button"
          className="btn btn-stage-outline flex-shrink-0 d-inline-flex align-items-center justify-content-center gap-2"
          onClick={() => setOpen(true)}
        >
          <i className="bi bi-cloud-arrow-up text-gold" />
          <span>Cloudinary</span>
        </button>

        {value && (
          <button
            type="button"
            className="btn btn-outline-danger flex-shrink-0"
            title="Xóa đường dẫn ảnh"
            onClick={() => onChange('')}
          >
            <i className="bi bi-x-lg" />
          </button>
        )}
      </div>

      {open && (
        <Suspense
          fallback={
            <div className="stage-modal-backdrop">
              <div className="stage-modal-dialog p-5 text-center">
                <div className="spinner-border text-warning mb-2" role="status" />
                <div className="small text-stage-muted">Đang mở thư viện Cloudinary...</div>
              </div>
            </div>
          }
        >
          <CloudinaryPicker
            currentUrl={value}
            onSelect={(url) => {
              onChange(url);
              setOpen(false);
            }}
            onClose={() => setOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default CloudinaryImageField;
