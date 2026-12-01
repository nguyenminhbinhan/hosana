import { Link } from 'react-router-dom';
import { getSafeUrl } from '../utils/safeUrl';

const SOCIAL_META = [
  { key: 'facebook', label: 'Facebook', icon: 'bi-facebook' },
  { key: 'youtube', label: 'YouTube', icon: 'bi-youtube' },
  { key: 'instagram', label: 'Instagram', icon: 'bi-instagram' },
  { key: 'spotify', label: 'Spotify', icon: 'bi-spotify' },
  { key: 'tiktok', label: 'TikTok', icon: 'bi-tiktok' }
];

export default function Footer({ contact }) {
  const socials = contact?.socials || {};
  const activeSocials = SOCIAL_META.map((item) => ({
    ...item,
    safeHref: getSafeUrl(socials[item.key])
  })).filter((item) => Boolean(item.safeHref));

  return (
    <footer className="stage-footer mt-auto">
      <div className="container">
        <div className="row g-4 align-items-start">
          <div className="col-lg-4">
            <div className="d-flex align-items-center gap-3 mb-3">
              <span className="brand-logo-frame">
                <img src="/logo.jpg" alt="Hosana Studio" />
              </span>
              <div>
                <h5 className="font-display fs-3 fw-bold text-gold mb-0">Hosana Studio</h5>
                <small className="text-stage-muted font-mono">
                  ARTISTIC BAND &amp; SOUND STAGE
                </small>
              </div>
            </div>
            <p className="text-stage-muted small mb-3">
              Không gian nghệ thuật âm nhạc đương đại — kết hợp trình diễn live band, thu âm phòng
              thu và mỹ học ánh sáng sân khấu.
            </p>
            {contact?.email && (
              <div className="small text-ivory opacity-75">
                <i className="bi bi-envelope text-gold me-2" />
                {contact.email}
              </div>
            )}
            {contact?.phone && (
              <div className="small text-ivory opacity-75 mt-1">
                <i className="bi bi-telephone text-crimson me-2" />
                {contact.phone}
              </div>
            )}
          </div>

          <div className="col-sm-6 col-lg-4">
            <h6 className="font-mono text-uppercase text-gold small mb-3">Điều hướng nhanh</h6>
            <div className="row row-cols-2 g-2 small">
              <div className="col">
                <Link to="/" className="text-stage-muted d-block py-1">
                  Trang chủ
                </Link>
              </div>
              <div className="col">
                <Link to="/band" className="text-stage-muted d-block py-1">
                  Nghệ thuật &amp; Band
                </Link>
              </div>
              <div className="col">
                <Link to="/instruments" className="text-stage-muted d-block py-1">
                  Nhạc cụ
                </Link>
              </div>
              <div className="col">
                <Link to="/shows" className="text-stage-muted d-block py-1">
                  Show diễn
                </Link>
              </div>
              <div className="col">
                <Link to="/audio" className="text-stage-muted d-block py-1">
                  Âm thanh
                </Link>
              </div>
              <div className="col">
                <Link to="/contact" className="text-stage-muted d-block py-1">
                  Liên hệ &amp; Booking
                </Link>
              </div>
              <div className="col">
                <Link to="/admin" className="text-stage-muted d-block py-1">
                  Quản trị CMS
                </Link>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-lg-4">
            <h6 className="font-mono text-uppercase text-gold small mb-3">Kết nối cộng đồng</h6>
            {activeSocials.length > 0 ? (
              <div className="d-flex flex-wrap gap-2">
                {activeSocials.map((social) => (
                  <a
                    key={social.key}
                    href={social.safeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-stage-outline btn-sm d-inline-flex align-items-center gap-2"
                  >
                    <i className={`bi ${social.icon} text-gold`} />
                    <span>{social.label}</span>
                  </a>
                ))}
              </div>
            ) : (
              <p className="small text-stage-muted mb-0">
                Đang cập nhật các kênh truyền thông chính thức.
              </p>
            )}
            {contact?.address && (
              <p className="small text-stage-muted mt-3 mb-0">
                <i className="bi bi-geo-alt text-crimson me-2" />
                {contact.address}
              </p>
            )}
          </div>
        </div>

        <hr className="stage-divider my-4" />

        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 small text-stage-muted">
          <span>© {new Date().getFullYear()} Hosana Studio. Bảo lưu mọi quyền.</span>
          <span className="font-mono">DARK STAGE · WARM GOLD · NEON CRIMSON</span>
        </div>
      </div>
    </footer>
  );
}
