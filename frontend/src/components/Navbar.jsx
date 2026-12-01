import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import audioEngine from '../services/audioEngine';

const NAV_ITEMS = [
  { to: '/', label: 'Trang chủ', end: true },
  { to: '/band', label: 'Nghệ thuật & Band' },
  { to: '/instruments', label: 'Nhạc cụ' },
  { to: '/shows', label: 'Show diễn' },
  { to: '/audio', label: 'Âm thanh' },
  { to: '/contact', label: 'Liên hệ' }
];

export default function Navbar() {
  const { isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [ambientActive, setAmbientActive] = useState(false);

  useEffect(() => {
    return audioEngine.subscribe((state) => {
      setAmbientActive(state.ambientActive);
    });
  }, []);

  const handleToggleAmbient = () => {
    audioEngine.toggleAmbient();
  };

  return (
    <header className="fixed-top stage-navbar">
      <nav className="navbar navbar-expand-lg navbar-dark py-2">
        <div className="container">
          <Link
            className="navbar-brand"
            to="/"
            onClick={() => setMenuOpen(false)}
          >
            <span className="brand-logo-frame">
              <img src="/logo.jpg" alt="Hosana Studio Logo" />
            </span>
            <span className="d-flex flex-column lh-sm">
              <span className="font-display fs-4 fw-bold text-gold">Hosana Studio</span>
              <span className="font-mono text-uppercase" style={{ fontSize: '0.62rem', letterSpacing: '0.16em', color: '#aba59b' }}>
                Band Nhạc Nghệ Thuật
              </span>
            </span>
          </Link>

          <button
            className="navbar-toggler border-0 shadow-none"
            type="button"
            aria-label="Mở menu điều hướng"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'} fs-3 text-gold`} />
          </button>

          <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`}>
            <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-1">
              {NAV_ITEMS.map((item) => (
                <li className="nav-item" key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `nav-link stage-nav-link ${isActive ? 'active' : ''}`
                    }
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="d-flex flex-wrap align-items-center gap-2 pt-2 pt-lg-0">
              <button
                type="button"
                className={`ambient-pill-btn ${ambientActive ? 'is-active' : ''}`}
                onClick={handleToggleAmbient}
                title="Bật/tắt âm nền không gian sân khấu"
              >
                <span className="sound-bars" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span>{ambientActive ? 'Âm nền: Bật' : 'Âm nền sân khấu'}</span>
              </button>

              {isAuthenticated ? (
                <Link
                  to="/admin"
                  className="btn btn-gold btn-sm d-inline-flex align-items-center gap-2 px-3 py-2"
                  onClick={() => setMenuOpen(false)}
                >
                  <i className="bi bi-sliders" />
                  <span>Quản trị CMS</span>
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="btn btn-stage-outline btn-sm d-inline-flex align-items-center gap-2 px-3 py-2"
                  onClick={() => setMenuOpen(false)}
                >
                  <i className="bi bi-shield-lock" />
                  <span>Đăng nhập</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
