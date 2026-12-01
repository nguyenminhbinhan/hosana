import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getSafeUrl } from '../utils/safeUrl';

const FILTERS = [
  { key: 'all', label: 'Tất cả show' },
  { key: 'upcoming', label: 'Sắp diễn ra' },
  { key: 'past', label: 'Đã diễn ra' }
];

function parseDateBadge(dateStr) {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) {
    return { day: '--', month: 'SHOW', year: '' };
  }
  return {
    day: String(date.getDate()).padStart(2, '0'),
    month: `TH${String(date.getMonth() + 1).padStart(2, '0')}`,
    year: String(date.getFullYear())
  };
}

export default function ShowsPage({ content }) {
  const [filter, setFilter] = useState('all');
  const [setlistShow, setSetlistShow] = useState(null);

  const shows = Array.isArray(content?.shows) ? content.shows : [];
  const filteredShows = shows.filter((show) => {
    if (filter === 'all') return true;
    if (filter === 'upcoming') return ['upcoming', 'open', 'limited'].includes(show.status);
    return show.status === filter;
  });

  return (
    <div className="stage-section">
      <div className="container">
        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-4 mb-5">
          <div>
            <span className="stage-kicker mb-2">
              <i className="bi bi-ticket-detailed" />
              SÂN KHẤU &amp; LỊCH DIỄN
            </span>
            <h1 className="font-display display-4 text-ivory mb-2">
              Các đêm diễn của Hosana Studio
            </h1>
            <p className="text-stage-muted mb-0" style={{ maxWidth: '600px' }}>
              Theo dõi lịch trình sân khấu sắp tới, xem danh sách tác phẩm trình diễn và đặt giữ chỗ
              trực tiếp cùng ban nhạc.
            </p>
          </div>

          <div className="stage-filter-pills">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`stage-filter-btn ${filter === f.key ? 'active' : ''}`}
                onClick={() => setFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredShows.length === 0 ? (
          <div className="stage-card p-5 text-center">
            <i className="bi bi-calendar-x fs-1 text-gold d-block mb-2" />
            <p className="text-stage-muted mb-0">
              Hiện chưa có đêm diễn nào trong mục này.
            </p>
          </div>
        ) : (
          <div className="row g-4">
            {filteredShows.map((show) => {
              const badge = parseDateBadge(show.date);
              const isUpcoming = ['upcoming', 'open', 'limited'].includes(show.status);
              const setlist = Array.isArray(show.setlist) ? show.setlist : [];

              return (
                <div className="col-lg-6" key={show.id || show.title}>
                  <article
                    className={`stage-card stage-card-hover h-100 d-flex flex-column ${
                      isUpcoming ? 'stage-card-crimson' : ''
                    }`}
                  >
                    {getSafeUrl(show.posterUrl) ? (
                      <div style={{ height: '220px', overflow: 'hidden', borderBottom: '1px solid rgba(247,244,238,0.1)' }}>
                        <img
                          src={getSafeUrl(show.posterUrl)}
                          alt={show.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>
                    ) : null}

                    <div className="p-4 d-flex flex-column flex-grow-1">
                      <div className="d-flex gap-3 align-items-start mb-3">
                        <div className="show-date-badge flex-shrink-0">
                          <div className="font-display fs-2 fw-bold text-gold lh-1">
                            {badge.day}
                          </div>
                          <div className="font-mono small text-ivory">{badge.month}</div>
                          {badge.year && (
                            <div className="font-mono text-stage-muted" style={{ fontSize: '0.68rem' }}>
                              {badge.year}
                            </div>
                          )}
                        </div>

                        <div className="flex-grow-1">
                          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                            <span
                              className={`status-pill ${
                                isUpcoming ? 'status-pill--upcoming' : 'status-pill--past'
                              }`}
                            >
                              <i className={`bi ${isUpcoming ? 'bi-stars' : 'bi-clock-history'}`} />
                              {isUpcoming ? 'Sắp diễn ra' : 'Đã diễn ra'}
                            </span>
                            {show.time && (
                              <span className="font-mono small text-gold">
                                <i className="bi bi-clock me-1" />
                                {show.time}
                              </span>
                            )}
                          </div>

                          <h3 className="font-display fs-3 text-ivory mb-1">{show.title}</h3>
                          <div className="small text-stage-muted">
                            <i className="bi bi-geo-alt text-crimson me-1" />
                            {show.venue} {show.city ? `· ${show.city}` : ''}
                          </div>
                        </div>
                      </div>

                      <p className="small text-stage-muted flex-grow-1 mb-3">
                        {show.description}
                      </p>

                      <div
                        className="d-flex flex-wrap justify-content-between align-items-center gap-2 p-2 px-3 rounded-3 mb-3"
                        style={{
                          background: 'rgba(255, 255, 255, 0.03)',
                          border: '1px solid rgba(247, 244, 238, 0.08)'
                        }}
                      >
                        <span className="small text-stage-muted">Giá vé / Hạng chỗ</span>
                        <span className="font-mono small text-gold fw-semibold">
                          {show.ticketPrice || 'Liên hệ'}
                        </span>
                      </div>

                      <div className="d-flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="btn btn-stage-outline btn-sm"
                          onClick={() => setSetlistShow(show)}
                        >
                          <i className="bi bi-music-note-list text-gold me-2" />
                          Setlist ({setlist.length})
                        </button>
                        <Link
                          to={`/contact?show=${encodeURIComponent(show.title)}`}
                          className={`btn btn-sm ms-auto ${
                            isUpcoming ? 'btn-crimson' : 'btn-gold'
                          }`}
                        >
                          <i className="bi bi-ticket-perforated me-2" />
                          Đặt vé / Giữ chỗ
                        </Link>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Setlist Modal */}
      {setlistShow && (
        <div className="stage-modal-backdrop" onClick={() => setSetlistShow(null)}>
          <div
            className="stage-modal-dialog p-4"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
              <div>
                <span className="stage-kicker mb-2">DANH MỤC TÁC PHẨM</span>
                <h3 className="font-display fs-2 text-ivory mb-0">{setlistShow.title}</h3>
                <div className="small text-stage-muted mt-1">
                  {setlistShow.venue} · {setlistShow.date}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-stage-outline btn-sm"
                onClick={() => setSetlistShow(null)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            {Array.isArray(setlistShow.setlist) && setlistShow.setlist.length > 0 ? (
              <ol className="list-group list-group-flush rounded-3 overflow-hidden mb-4">
                {setlistShow.setlist.map((song, idx) => (
                  <li
                    key={`${song}-${idx}`}
                    className="list-group-item d-flex align-items-center gap-3 py-3"
                    style={{
                      background: 'rgba(255, 255, 255, 0.03)',
                      color: '#f7f4ee',
                      borderColor: 'rgba(247, 244, 238, 0.09)'
                    }}
                  >
                    <span className="font-mono small text-gold">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="fw-medium">{song}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-stage-muted mb-4">Setlist sẽ được cập nhật sát giờ diễn.</p>
            )}

            <div className="d-flex justify-content-end gap-2">
              <Link
                to={`/contact?show=${encodeURIComponent(setlistShow.title)}`}
                className="btn btn-crimson btn-sm"
              >
                Đặt vé / Giữ chỗ cho đêm diễn này
              </Link>
              <button
                type="button"
                className="btn btn-stage-outline btn-sm"
                onClick={() => setSetlistShow(null)}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
