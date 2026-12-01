import { lazy, Suspense, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StageSpinner from '../components/StageSpinner';

const AdminAccountManager = lazy(() => import('../components/AdminAccountManager'));

export default function LoginPage() {
  const { user, isAuthenticated, login, logout } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/admin';

  const [activeTab, setActiveTab] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e, stayOnManage = false) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ username: username.trim(), password });
      setPassword('');
      if (stayOnManage) {
        setActiveTab('manage');
      } else {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Tên đăng nhập hoặc mật khẩu không chính xác.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="stage-section d-flex align-items-center" style={{ minHeight: '80vh' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className={activeTab === 'manage' && isAuthenticated ? 'col-lg-8' : 'col-md-8 col-lg-6 col-xl-5'}>
            <div className="spotlight-card p-4 p-sm-5">
              <div className="text-center mb-4">
                <div
                  className="mx-auto mb-3 rounded-4 overflow-hidden"
                  style={{
                    width: '82px',
                    height: '82px',
                    border: '1px solid rgba(247, 198, 94, 0.45)',
                    boxShadow: '0 0 24px rgba(239, 43, 79, 0.25)'
                  }}
                >
                  <img
                    src="/logo.jpg"
                    alt="Hosana Studio"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <span className="stage-kicker mb-2">BẢNG ĐIỀU KHIỂN NỘI DUNG</span>
                <h1 className="font-display fs-1 text-ivory mb-1">
                  {activeTab === 'manage' ? 'Tài khoản Quản trị' : 'Đăng nhập Quản trị'}
                </h1>
                <p className="small text-stage-muted mb-0">
                  {activeTab === 'manage'
                    ? 'Chỉnh sửa thông tin đăng nhập, đổi mật khẩu hoặc tạo thêm tài khoản admin.'
                    : 'Truy cập Hosana Studio CMS để quản lý band, nhạc cụ, show diễn và Cloudinary.'}
                </p>
              </div>

              {/* Tab Switcher */}
              <div className="d-flex gap-2 mb-4 justify-content-center">
                <button
                  type="button"
                  className={`btn btn-sm flex-grow-1 ${
                    activeTab === 'login' ? 'btn-gold' : 'btn-stage-outline'
                  }`}
                  onClick={() => {
                    setError('');
                    setActiveTab('login');
                  }}
                >
                  <i className="bi bi-box-arrow-in-right me-1" />
                  Đăng nhập
                </button>
                {(!isAuthenticated || isSuperAdmin) && (
                  <button
                    type="button"
                    className={`btn btn-sm flex-grow-1 ${
                      activeTab === 'manage' ? 'btn-gold' : 'btn-stage-outline'
                    }`}
                    onClick={() => {
                      setError('');
                      setActiveTab('manage');
                    }}
                  >
                    <i className="bi bi-shield-lock me-1" />
                    Sửa / Tạo Admin
                  </button>
                )}
              </div>

              {error && (
                <div className="alert alert-danger d-flex align-items-center gap-2 small py-2 mb-3">
                  <i className="bi bi-exclamation-triangle-fill" />
                  <span>{error}</span>
                </div>
              )}

              {activeTab === 'login' ? (
                isAuthenticated ? (
                  <div className="stage-card p-4 text-center">
                    <span className="status-pill status-pill--gold mb-2">
                      Đã đăng nhập
                    </span>
                    <h2 className="font-display fs-3 text-ivory mb-1">
                      {user?.displayName || user?.username}
                    </h2>
                    <p className="font-mono small text-gold mb-4">@{user?.username}</p>

                    <div className="d-flex flex-column gap-2">
                      <Link to="/admin" className="btn btn-gold">
                        <i className="bi bi-speedometer2 me-2" />
                        Vào trang Quản trị CMS
                      </Link>
                      {isSuperAdmin && (
                        <button
                          type="button"
                          className="btn btn-stage-outline"
                          onClick={() => setActiveTab('manage')}
                        >
                          <i className="bi bi-person-gear me-2" />
                          Đổi tài khoản / Tạo thêm Admin
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-crimson"
                        onClick={logout}
                      >
                        <i className="bi bi-box-arrow-right me-2" />
                        Đăng xuất
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={(e) => handleSubmit(e, false)} noValidate>
                    <div className="mb-3">
                      <label className="form-label">Tên đăng nhập</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="admin"
                        autoComplete="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                      />
                    </div>

                    <div className="mb-4">
                      <label className="form-label">Mật khẩu</label>
                      <div className="input-group">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          className="form-control"
                          placeholder="Nhập mật khẩu quản trị"
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                        <button
                          type="button"
                          className="btn btn-stage-outline"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                        >
                          <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="btn btn-gold w-100 py-2"
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Đang xác thực...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-box-arrow-in-right me-2" />
                          Vào trang Quản trị
                        </>
                      )}
                    </button>
                  </form>
                )
              ) : isAuthenticated ? (
                <div>
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-3 border-bottom border-secondary-subtle">
                    <div className="small text-stage-muted">
                      Đang xác thực với quyền admin:{' '}
                      <strong className="text-gold">@{user?.username}</strong>
                    </div>
                    <div className="d-flex gap-2">
                      <Link to="/admin" className="btn btn-gold btn-sm">
                        <i className="bi bi-speedometer2 me-1" />
                        Vào CMS
                      </Link>
                      <button
                        type="button"
                        className="btn btn-crimson btn-sm"
                        onClick={logout}
                      >
                        Đăng xuất
                      </button>
                    </div>
                  </div>
                  {isSuperAdmin ? (
                    <Suspense fallback={<StageSpinner label="Đang tải trình quản lý tài khoản..." />}>
                      <AdminAccountManager compact />
                    </Suspense>
                  ) : (
                    <div className="alert alert-warning small mb-0">
                      Chỉ tài khoản <strong>super_admin</strong> mới có quyền quản lý danh sách tài khoản quản trị.
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={(e) => handleSubmit(e, true)} noValidate>
                  <div
                    className="alert small py-2 mb-3"
                    style={{
                      background: 'rgba(247, 198, 94, 0.08)',
                      border: '1px solid rgba(247, 198, 94, 0.25)',
                      color: '#f7c65e'
                    }}
                  >
                    <i className="bi bi-shield-check me-2" />
                    Để bảo mật, vui lòng xác nhận đăng nhập bằng tài khoản admin hiện tại trước khi sửa hoặc tạo thêm admin.
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Tên đăng nhập admin hiện tại</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="admin"
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label">Mật khẩu hiện tại</label>
                    <div className="input-group">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        className="form-control"
                        placeholder="Nhập mật khẩu quản trị"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="btn btn-stage-outline"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      >
                        <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-gold w-100 py-2"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Đang xác thực...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-unlock me-2" />
                        Mở khóa quản lý tài khoản Admin
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
