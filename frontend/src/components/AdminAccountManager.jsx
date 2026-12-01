import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const ROLE_OPTIONS = [
  { value: 'super_admin', label: 'Super Admin (Toàn quyền)' },
  { value: 'editor', label: 'Editor (Biên tập nội dung)' }
];

function getRoleBadge(role) {
  if (role === 'editor') {
    return { label: 'Editor', className: 'status-pill status-pill--past' };
  }
  return { label: 'Super Admin', className: 'status-pill status-pill--upcoming' };
}

const EMPTY_CREATE = {
  username: '',
  displayName: '',
  role: 'editor',
  password: '',
  confirmPassword: ''
};

export default function AdminAccountManager({ compact = false }) {
  const { user, syncUser } = useAuth();
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState({ type: '', message: '' });

  const [createForm, setCreateForm] = useState(EMPTY_CREATE);
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({
    username: '',
    displayName: '',
    role: 'super_admin',
    newPassword: '',
    confirmNewPassword: '',
    currentPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState(false);

  const loadAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const list = await api.getAdmins();
      setAdmins(list);
    } catch (err) {
      setNotice({
        type: 'danger',
        message: err.message || 'Không tải được danh sách tài khoản admin.'
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdmins();
  }, [loadAdmins]);

  const startEdit = (admin) => {
    setNotice({ type: '', message: '' });
    setEditTarget(admin);
    setEditForm({
      username: admin.username || '',
      displayName: admin.displayName || '',
      role: admin.role === 'editor' ? 'editor' : 'super_admin',
      newPassword: '',
      confirmNewPassword: '',
      currentPassword: ''
    });
  };

  const handleUpdateAdmin = async (e) => {
    e.preventDefault();
    if (!editTarget) return;
    setNotice({ type: '', message: '' });

    if (!editForm.username.trim()) {
      setNotice({ type: 'danger', message: 'Tên đăng nhập không được để trống.' });
      return;
    }
    if (!editForm.currentPassword) {
      setNotice({
        type: 'danger',
        message: 'Vui lòng nhập mật khẩu hiện tại của bạn để xác nhận thay đổi.'
      });
      return;
    }
    if (editForm.newPassword && editForm.newPassword.length < 8) {
      setNotice({ type: 'danger', message: 'Mật khẩu mới phải có ít nhất 8 ký tự.' });
      return;
    }
    if (editForm.newPassword !== editForm.confirmNewPassword) {
      setNotice({ type: 'danger', message: 'Xác nhận mật khẩu mới chưa khớp.' });
      return;
    }

    setSaving(true);
    try {
      const updated = await api.updateAdmin(editTarget.id, {
        username: editForm.username.trim(),
        displayName: editForm.displayName.trim() || editForm.username.trim(),
        role: editForm.role,
        newPassword: editForm.newPassword || '',
        currentPassword: editForm.currentPassword
      });

      const isSelf =
        (user?.id && user.id === editTarget.id) || user?.username === editTarget.username;
      if (isSelf && updated) {
        syncUser(updated);
      }

      setEditTarget(null);
      setNotice({
        type: 'success',
        message: `Đã cập nhật tài khoản "${updated?.username || editForm.username.trim()}" thành công!`
      });
      await loadAdmins();
    } catch (err) {
      setNotice({ type: 'danger', message: err.message || 'Cập nhật tài khoản thất bại.' });
    } finally {
      setSaving(false);
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setNotice({ type: '', message: '' });

    if (!createForm.username.trim() || !createForm.password) {
      setNotice({ type: 'danger', message: 'Vui lòng nhập Tên đăng nhập và Mật khẩu.' });
      return;
    }
    if (createForm.password.length < 8) {
      setNotice({ type: 'danger', message: 'Mật khẩu phải có ít nhất 8 ký tự.' });
      return;
    }
    if (createForm.password !== createForm.confirmPassword) {
      setNotice({ type: 'danger', message: 'Xác nhận mật khẩu chưa khớp.' });
      return;
    }

    setSaving(true);
    try {
      const created = await api.createAdmin({
        username: createForm.username.trim(),
        displayName: createForm.displayName.trim() || createForm.username.trim(),
        role: createForm.role,
        password: createForm.password
      });
      setCreateForm(EMPTY_CREATE);
      setNotice({
        type: 'success',
        message: `Đã tạo tài khoản admin "${created?.username}" thành công!`
      });
      await loadAdmins();
    } catch (err) {
      setNotice({ type: 'danger', message: err.message || 'Tạo tài khoản thất bại.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAdmin = async (admin) => {
    if (!window.confirm(`Xóa tài khoản admin "${admin.username}"?`)) return;
    setNotice({ type: '', message: '' });
    setSaving(true);
    try {
      await api.deleteAdmin(admin.id);
      if (editTarget?.id === admin.id) {
        setEditTarget(null);
      }
      setNotice({ type: 'success', message: `Đã xóa tài khoản "${admin.username}".` });
      await loadAdmins();
    } catch (err) {
      setNotice({ type: 'danger', message: err.message || 'Không thể xóa tài khoản.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {notice.message && (
        <div
          className={`alert alert-${notice.type} d-flex justify-content-between align-items-center mb-0 small py-2`}
        >
          <span>{notice.message}</span>
          <button
            type="button"
            className="btn-close"
            aria-label="Đóng"
            onClick={() => setNotice({ type: '', message: '' })}
          />
        </div>
      )}

      {/* Existing Admins List */}
      <div className="stage-card p-3 p-sm-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h3 className="font-display fs-3 text-gold mb-0">
              Danh sách Tài khoản Admin ({admins.length})
            </h3>
            <div className="small text-stage-muted">
              Chọn <strong>Sửa</strong> để đổi tên đăng nhập, phân quyền hoặc mật khẩu.
            </div>
          </div>
          <button
            type="button"
            className="btn btn-stage-outline btn-sm"
            onClick={() => setShowPasswords((prev) => !prev)}
          >
            <i className={`bi ${showPasswords ? 'bi-eye-slash' : 'bi-eye'} me-1`} />
            {showPasswords ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          </button>
        </div>

        {loading ? (
          <div className="text-center py-3 text-stage-muted small">
            <div className="spinner-border spinner-border-sm text-warning me-2" />
            Đang tải danh sách tài khoản...
          </div>
        ) : (
          <div className="d-flex flex-column gap-2">
            {admins.map((item) => {
              const isSelf =
                (user?.id && user.id === item.id) || user?.username === item.username;
              const badge = getRoleBadge(item.role);
              return (
                <div
                  key={item.id}
                  className="p-3 rounded-3 d-flex flex-wrap justify-content-between align-items-center gap-2"
                  style={{
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: isSelf
                      ? '1px solid rgba(247, 198, 94, 0.4)'
                      : '1px solid rgba(247, 244, 238, 0.08)'
                  }}
                >
                  <div>
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <span className="fw-semibold text-ivory">
                        {item.displayName || item.username}
                      </span>
                      <span className="font-mono small text-gold">@{item.username}</span>
                      <span className={badge.className}>{badge.label}</span>
                      {isSelf && (
                        <span className="status-pill status-pill--gold">Đang đăng nhập</span>
                      )}
                    </div>
                  </div>
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-stage-outline btn-sm"
                      onClick={() => startEdit(item)}
                      disabled={saving}
                    >
                      <i className="bi bi-pencil-square me-1" />
                      Sửa
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleDeleteAdmin(item)}
                      disabled={saving || isSelf || admins.length <= 1}
                      title={
                        isSelf
                          ? 'Không thể xóa tài khoản đang đăng nhập'
                          : admins.length <= 1
                            ? 'Phải giữ ít nhất 1 tài khoản admin'
                            : 'Xóa tài khoản'
                      }
                    >
                      <i className="bi bi-trash" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Existing Admin Form */}
      {editTarget && (
        <form onSubmit={handleUpdateAdmin} className="stage-card stage-card-crimson p-3 p-sm-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3 className="font-display fs-3 text-gold mb-0">
              Chỉnh sửa Admin: @{editTarget.username}
            </h3>
            <button
              type="button"
              className="btn btn-stage-outline btn-sm"
              onClick={() => setEditTarget(null)}
            >
              Hủy
            </button>
          </div>

          <div className="row g-3">
            <div className={compact ? 'col-12' : 'col-md-4'}>
              <label className="form-label small">Tên đăng nhập mới *</label>
              <input
                type="text"
                className="form-control"
                value={editForm.username}
                onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                required
              />
            </div>
            <div className={compact ? 'col-12' : 'col-md-4'}>
              <label className="form-label small">Tên hiển thị</label>
              <input
                type="text"
                className="form-control"
                value={editForm.displayName}
                onChange={(e) => setEditForm({ ...editForm, displayName: e.target.value })}
              />
            </div>
            <div className={compact ? 'col-12' : 'col-md-4'}>
              <label className="form-label small">Vai trò (Role)</label>
              <select
                className="form-select"
                value={editForm.role}
                onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
              >
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className={compact ? 'col-12' : 'col-md-6'}>
              <label className="form-label small">Mật khẩu mới (để trống nếu giữ nguyên)</label>
              <input
                type={showPasswords ? 'text' : 'password'}
                className="form-control"
                placeholder="Ít nhất 8 ký tự"
                value={editForm.newPassword}
                onChange={(e) => setEditForm({ ...editForm, newPassword: e.target.value })}
              />
            </div>
            <div className={compact ? 'col-12' : 'col-md-6'}>
              <label className="form-label small">Xác nhận mật khẩu mới</label>
              <input
                type={showPasswords ? 'text' : 'password'}
                className="form-control"
                placeholder="Nhập lại mật khẩu mới"
                value={editForm.confirmNewPassword}
                onChange={(e) =>
                  setEditForm({ ...editForm, confirmNewPassword: e.target.value })
                }
              />
            </div>
            <div className="col-12">
              <label className="form-label small text-gold">
                Mật khẩu quản trị hiện tại của bạn (để xác nhận) *
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                className="form-control"
                placeholder="Nhập mật khẩu hiện tại"
                value={editForm.currentPassword}
                onChange={(e) => setEditForm({ ...editForm, currentPassword: e.target.value })}
                required
              />
            </div>
            <div className="col-12">
              <button type="submit" className="btn btn-gold" disabled={saving}>
                <i className="bi bi-check2-circle me-2" />
                {saving ? 'Đang lưu...' : 'Lưu thay đổi tài khoản'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Create New Admin Form */}
      <form onSubmit={handleCreateAdmin} className="stage-card p-3 p-sm-4">
        <h3 className="font-display fs-3 text-ivory mb-3">
          <i className="bi bi-person-plus text-gold me-2" />
          Tạo thêm tài khoản Admin mới
        </h3>
        <div className="row g-3">
          <div className={compact ? 'col-12' : 'col-md-4'}>
            <label className="form-label small">Tên đăng nhập *</label>
            <input
              type="text"
              className="form-control"
              placeholder="VD: hosana.editor"
              value={createForm.username}
              onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })}
              required
            />
          </div>
          <div className={compact ? 'col-12' : 'col-md-4'}>
            <label className="form-label small">Tên hiển thị</label>
            <input
              type="text"
              className="form-control"
              placeholder="VD: Biên tập viên Sân khấu"
              value={createForm.displayName}
              onChange={(e) => setCreateForm({ ...createForm, displayName: e.target.value })}
            />
          </div>
          <div className={compact ? 'col-12' : 'col-md-4'}>
            <label className="form-label small">Vai trò (Role)</label>
            <select
              className="form-select"
              value={createForm.role}
              onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className={compact ? 'col-12' : 'col-md-6'}>
            <label className="form-label small">Mật khẩu (tối thiểu 8 ký tự) *</label>
            <input
              type={showPasswords ? 'text' : 'password'}
              className="form-control"
              placeholder="Nhập mật khẩu mạnh"
              value={createForm.password}
              onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
              required
            />
          </div>
          <div className={compact ? 'col-12' : 'col-md-6'}>
            <label className="form-label small">Xác nhận mật khẩu *</label>
            <input
              type={showPasswords ? 'text' : 'password'}
              className="form-control"
              placeholder="Nhập lại mật khẩu"
              value={createForm.confirmPassword}
              onChange={(e) =>
                setCreateForm({ ...createForm, confirmPassword: e.target.value })
              }
              required
            />
          </div>
          <div className="col-12">
            <button type="submit" className="btn btn-crimson" disabled={saving}>
              <i className="bi bi-person-plus-fill me-2" />
              {saving ? 'Đang tạo...' : 'Tạo tài khoản Admin'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
