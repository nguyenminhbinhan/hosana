import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { getSafeEmail, getSafeTel, getSafeUrl } from '../utils/safeUrl';

const BOOKING_TYPES = [
  'Đặt vé / Giữ chỗ Show',
  'Mời Band Biểu diễn Sự kiện',
  'Thu âm & Phối khí Studio',
  'Hợp tác Nghệ thuật Khác'
];

const SOCIAL_META = [
  { key: 'facebook', label: 'Facebook', icon: 'bi-facebook' },
  { key: 'youtube', label: 'YouTube', icon: 'bi-youtube' },
  { key: 'instagram', label: 'Instagram', icon: 'bi-instagram' },
  { key: 'spotify', label: 'Spotify', icon: 'bi-spotify' },
  { key: 'tiktok', label: 'TikTok', icon: 'bi-tiktok' }
];

export default function ContactPage({ content }) {
  const [searchParams] = useSearchParams();
  const showParam = searchParams.get('show') || '';
  const contact = content?.contact || {};
  const socials = contact.socials || {};

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    bookingType: showParam ? 'Đặt vé / Giữ chỗ Show' : 'Mời Band Biểu diễn Sự kiện',
    eventDate: '',
    venue: '',
    budget: '',
    message: showParam ? `Tôi muốn đặt vé / giữ chỗ cho đêm diễn: ${showParam}` : ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    if (showParam) {
      setForm((prev) => ({
        ...prev,
        bookingType: 'Đặt vé / Giữ chỗ Show',
        message: `Tôi muốn đặt vé / giữ chỗ cho đêm diễn: ${showParam}`
      }));
    }
  }, [showParam]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus({
        type: 'danger',
        message: 'Vui lòng điền đầy đủ Họ tên, Email và Nội dung yêu cầu.'
      });
      return;
    }

    setSubmitting(true);
    try {
      await api.createBooking({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        bookingType: form.bookingType,
        eventDate: form.eventDate,
        venue: form.venue.trim(),
        budget: form.budget.trim(),
        message: form.message.trim()
      });

      setStatus({
        type: 'success',
        message:
          'Yêu cầu của bạn đã được gửi thành công! Đội ngũ Hosana Studio sẽ phản hồi trong thời gian sớm nhất.'
      });

      setForm({
        name: '',
        email: '',
        phone: '',
        bookingType: 'Mời Band Biểu diễn Sự kiện',
        eventDate: '',
        venue: '',
        budget: '',
        message: ''
      });
    } catch (err) {
      setStatus({
        type: 'danger',
        message: err.message || 'Không thể gửi yêu cầu lúc này. Vui lòng thử lại sau.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="stage-section">
      <div className="container">
        <div className="mb-5">
          <span className="stage-kicker mb-2">
            <i className="bi bi-envelope-heart" />
            LIÊN HỆ &amp; BOOKING
          </span>
          <h1 className="font-display display-4 text-ivory mb-2">
            Kết nối cùng Hosana Studio
          </h1>
          <p className="text-stage-muted mb-0" style={{ maxWidth: '640px' }}>
            {contact.bookingNote ||
              'Gửi yêu cầu đặt vé đêm diễn, mời ban nhạc biểu diễn hoặc đặt lịch thu âm tại phòng thu.'}
          </p>
        </div>

        <div className="row g-4">
          {/* Contact Details */}
          <div className="col-lg-5">
            <div className="stage-card p-4 h-100 d-flex flex-column justify-content-between">
              <div>
                <h2 className="font-display fs-2 text-gold mb-3">
                  {contact.studioName || 'Hosana Studio'}
                </h2>

                <div className="d-flex flex-column gap-3 mb-4">
                  {getSafeEmail(contact.email) && (
                    <div className="d-flex align-items-start gap-3">
                      <i className="bi bi-envelope text-gold fs-5" />
                      <div>
                        <div className="small text-stage-muted">Email</div>
                        <a href={`mailto:${getSafeEmail(contact.email)}`} className="text-ivory">
                          {contact.email}
                        </a>
                      </div>
                    </div>
                  )}

                  {getSafeTel(contact.phone) && (
                    <div className="d-flex align-items-start gap-3">
                      <i className="bi bi-telephone text-crimson fs-5" />
                      <div>
                        <div className="small text-stage-muted">Hotline / Booking</div>
                        <a href={`tel:${getSafeTel(contact.phone)}`} className="text-ivory">
                          {contact.phone}
                        </a>
                      </div>
                    </div>
                  )}

                  {contact.address && (
                    <div className="d-flex align-items-start gap-3">
                      <i className="bi bi-geo-alt text-gold fs-5" />
                      <div>
                        <div className="small text-stage-muted">Địa chỉ phòng thu</div>
                        <div className="text-ivory">{contact.address}</div>
                      </div>
                    </div>
                  )}

                  {contact.workingHours && (
                    <div className="d-flex align-items-start gap-3">
                      <i className="bi bi-clock text-crimson fs-5" />
                      <div>
                        <div className="small text-stage-muted">Giờ làm việc</div>
                        <div className="text-ivory">{contact.workingHours}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <div className="font-mono small text-gold text-uppercase mb-2">
                  Kênh chính thức
                </div>
                <div className="d-flex flex-wrap gap-2">
                  {SOCIAL_META.map((s) => ({ ...s, safeHref: getSafeUrl(socials[s.key]) }))
                    .filter((s) => Boolean(s.safeHref))
                    .map((social) => (
                      <a
                        key={social.key}
                        href={social.safeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-stage-outline btn-sm"
                      >
                        <i className={`bi ${social.icon} text-gold me-2`} />
                        {social.label}
                      </a>
                    ))}
                </div>
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div className="col-lg-7">
            <div className="spotlight-card h-100">
              <h2 className="font-display fs-2 text-ivory mb-3">
                Gửi yêu cầu đặt lịch / giữ chỗ
              </h2>

              {showParam && (
                <div className="alert alert-warning bg-opacity-10 border-warning text-warning small py-2 mb-3">
                  <i className="bi bi-ticket-perforated me-2" />
                  Đang chọn đặt chỗ cho đêm diễn: <strong>{showParam}</strong>
                </div>
              )}

              {status.message && (
                <div className={`alert alert-${status.type} mb-3`}>
                  {status.message}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Họ và tên *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Nguyễn Minh Anh"
                      value={form.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Email liên hệ *</label>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="ban@example.com"
                      value={form.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Số điện thoại</label>
                    <input
                      type="tel"
                      className="form-control"
                      placeholder="0909 xxx xxx"
                      value={form.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Loại yêu cầu</label>
                    <select
                      className="form-select"
                      value={form.bookingType}
                      onChange={(e) => handleChange('bookingType', e.target.value)}
                    >
                      {BOOKING_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-4">
                    <label className="form-label">Ngày dự kiến</label>
                    <input
                      type="date"
                      className="form-control"
                      value={form.eventDate}
                      onChange={(e) => handleChange('eventDate', e.target.value)}
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label">Địa điểm / Thành phố</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="TP.HCM / Hà Nội..."
                      value={form.venue}
                      onChange={(e) => handleChange('venue', e.target.value)}
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label">Ngân sách / Số ghế</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="VD: 2 vé VIP / Thỏa thuận"
                      value={form.budget}
                      onChange={(e) => handleChange('budget', e.target.value)}
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label">Lời nhắn chi tiết *</label>
                    <textarea
                      rows="4"
                      className="form-control"
                      placeholder="Chia sẻ thêm về sự kiện, khung giờ hoặc số lượng vé bạn muốn giữ..."
                      value={form.message}
                      onChange={(e) => handleChange('message', e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-12 d-flex justify-content-end">
                    <button
                      type="submit"
                      className="btn btn-gold px-4"
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Đang gửi yêu cầu...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-send me-2" />
                          Gửi yêu cầu Booking
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
