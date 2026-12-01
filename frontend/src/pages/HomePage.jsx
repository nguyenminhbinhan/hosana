import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import audioEngine from '../services/audioEngine';
import { getSafeUrl } from '../utils/safeUrl';

function formatShortDate(dateStr) {
  if (!dateStr) return 'Sắp công bố';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

const QUICK_LINKS = [
  {
    to: '/band',
    icon: 'bi-people',
    title: 'Nghệ thuật & Band',
    desc: 'Câu chuyện sân khấu và đội hình nghệ sĩ của Hosana Studio.',
    accent: 'gold'
  },
  {
    to: '/instruments',
    icon: 'bi-vinyl',
    title: 'Nhạc cụ & Âm sắc',
    desc: 'Khám phá hệ thống đàn, preamp và nghe thử âm sắc trực tiếp.',
    accent: 'crimson'
  },
  {
    to: '/shows',
    icon: 'bi-ticket-perforated',
    title: 'Show diễn',
    desc: 'Lịch diễn sắp tới, setlist và đặt chỗ cho các đêm nhạc.',
    accent: 'gold'
  },
  {
    to: '/audio',
    icon: 'bi-soundwave',
    title: 'Phòng nghe Audio',
    desc: 'Trình phát nhạc trực tuyến kèm dải tần ánh sáng thời gian thực.',
    accent: 'crimson'
  },
  {
    to: '/contact',
    icon: 'bi-envelope-paper',
    title: 'Liên hệ & Booking',
    desc: 'Mời ban nhạc biểu diễn, hợp tác thu âm hoặc giữ vé show.',
    accent: 'gold'
  }
];

export default function HomePage({ content }) {
  const canvasRef = useRef(null);
  const [audioState, setAudioState] = useState(audioEngine.getState());

  const home = content?.home || {};
  const shows = Array.isArray(content?.shows) ? content.shows : [];
  const audioTracks = Array.isArray(content?.audio) ? content.audio : [];

  const upcomingShows = shows
    .filter((s) => ['upcoming', 'open', 'limited'].includes(s.status))
    .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
  const nextShow = upcomingShows[0] || shows[0] || null;
  const featuredTrack = audioTracks[0] || {
    id: 'spotlight-preview',
    title: 'Hosana Stage Preview',
    artist: 'Hosana Studio',
    mode: 'ambient',
    bpm: 78
  };

  useEffect(() => {
    return audioEngine.subscribe(setAudioState);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let frameId;
    const particles = Array.from({ length: 42 }, (_, idx) => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 2.4,
      vx: (Math.random() - 0.5) * 0.00045,
      vy: -0.00025 - Math.random() * 0.00045,
      alpha: 0.25 + Math.random() * 0.55,
      color: idx % 3 === 0 ? '239, 43, 79' : '247, 198, 94'
    }));

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -0.02) p.y = 1.02;
        if (p.x < -0.02) p.x = 1.02;
        if (p.x > 1.02) p.x = -0.02;

        const px = p.x * canvas.width;
        const py = p.y * canvas.height;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.shadowBlur = 12;
        ctx.shadowColor = `rgba(${p.color}, 0.65)`;
        ctx.fill();
      });
      ctx.shadowBlur = 0;
      frameId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const isFeaturedPlaying =
    audioState.isPlayingTrack && audioState.currentTrackId === featuredTrack.id;

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-stage">
        <canvas ref={canvasRef} className="hero-particles-canvas" aria-hidden="true" />

        <div className="container hero-content">
          <div className="row g-5 align-items-center">
            <div className="col-lg-7">
              <span className="stage-kicker mb-3">
                <i className="bi bi-stars" />
                {home.badge || 'SÂN KHẤU NGHỆ THUẬT ĐƯƠNG ĐẠI'}
              </span>

              <h1 className="hero-title mb-4">
                {home.headline || 'Âm thanh chạm vào khoảng lặng ánh sáng'}
              </h1>

              <p className="lead text-stage-muted mb-4" style={{ maxWidth: '600px' }}>
                {home.subheadline}
              </p>

              <div className="d-flex flex-wrap gap-3 mb-5">
                <Link to="/shows" className="btn btn-gold d-inline-flex align-items-center gap-2">
                  <i className="bi bi-calendar-event" />
                  <span>{home.ctaPrimaryLabel || 'Khám phá Show diễn'}</span>
                </Link>
                <Link
                  to="/contact"
                  className="btn btn-crimson d-inline-flex align-items-center gap-2"
                >
                  <i className="bi bi-mic" />
                  <span>{home.ctaSecondaryLabel || 'Đặt lịch biểu diễn'}</span>
                </Link>
                <Link
                  to="/audio"
                  className="btn btn-stage-outline d-inline-flex align-items-center gap-2"
                >
                  <i className="bi bi-play-circle text-gold" />
                  <span>Nghe phòng thu</span>
                </Link>
              </div>

              {/* Live Stats */}
              {Array.isArray(home.stats) && home.stats.length > 0 && (
                <div className="row g-3 pt-2">
                  {home.stats.map((stat, idx) => (
                    <div className="col-6 col-sm-3" key={`${stat.label}-${idx}`}>
                      <div
                        className="p-3 rounded-4 h-100"
                        style={{
                          background: 'rgba(255, 255, 255, 0.03)',
                          border: '1px solid rgba(247, 244, 238, 0.08)'
                        }}
                      >
                        <div className="font-display fs-2 fw-bold text-gold lh-1 mb-1">
                          {stat.value}
                        </div>
                        <div className="small text-stage-muted" style={{ fontSize: '0.78rem' }}>
                          {stat.label}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Spotlight Card */}
            <div className="col-lg-5">
              <div className="spotlight-card">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="status-pill status-pill--gold">
                    <i className="bi bi-broadcast" />
                    TIÊU ĐIỂM SÂN KHẤU
                  </span>
                  <span className="font-mono small text-stage-muted">LIVE · ANALOG</span>
                </div>

                <div className="spotlight-logo-wrap mb-3">
                  <img
                    src={getSafeUrl(home.heroImageUrl) || '/logo.jpg'}
                    alt={home.spotlightTitle || 'Hosana Studio Spotlight'}
                  />
                </div>

                <h3 className="font-display fs-3 text-ivory mb-2">
                  {home.spotlightTitle || 'Hosana Live Session'}
                </h3>
                <p className="small text-stage-muted mb-3">
                  {home.spotlightSubtitle}
                </p>

                <div
                  className="d-flex align-items-center justify-content-between gap-2 p-3 rounded-4"
                  style={{
                    background: 'rgba(16, 16, 19, 0.86)',
                    border: '1px solid rgba(247, 198, 94, 0.22)'
                  }}
                >
                  <div className="overflow-hidden">
                    <div className="small font-mono text-gold text-uppercase">Nghe nhanh</div>
                    <div className="fw-semibold text-ivory text-truncate">
                      {featuredTrack.title}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn ${isFeaturedPlaying ? 'btn-crimson' : 'btn-gold'} btn-sm rounded-pill px-3 flex-shrink-0`}
                    onClick={() => audioEngine.toggleTrack(featuredTrack)}
                  >
                    <i className={`bi ${isFeaturedPlaying ? 'bi-pause-fill' : 'bi-play-fill'} me-1`} />
                    {isFeaturedPlaying ? 'Tạm dừng' : 'Phát thử'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Next Upcoming Show Highlight */}
      {nextShow && (
        <section className="stage-section pt-2">
          <div className="container">
            <div className="stage-card stage-card-crimson p-4 p-lg-5">
              <div className="row g-4 align-items-center">
                <div className="col-lg-8">
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                    <span className="status-pill status-pill--upcoming">
                      <i className="bi bi-fire" />
                      {nextShow.status === 'upcoming' ? 'Đêm diễn sắp tới' : 'Show tiêu biểu'}
                    </span>
                    <span className="font-mono small text-gold">
                      {formatShortDate(nextShow.date)} · {nextShow.time || '20:00'}
                    </span>
                  </div>

                  <h2 className="font-display display-6 text-ivory mb-2">{nextShow.title}</h2>
                  <p className="text-stage-muted mb-3">{nextShow.description}</p>

                  <div className="d-flex flex-wrap gap-4 small text-ivory opacity-75">
                    <span>
                      <i className="bi bi-geo-alt text-crimson me-2" />
                      {nextShow.venue}, {nextShow.city}
                    </span>
                    {nextShow.ticketPrice && (
                      <span>
                        <i className="bi bi-ticket text-gold me-2" />
                        {nextShow.ticketPrice}
                      </span>
                    )}
                  </div>
                </div>

                <div className="col-lg-4 text-lg-end">
                  <div className="d-flex flex-wrap justify-content-lg-end gap-2">
                    <Link
                      to={`/contact?show=${encodeURIComponent(nextShow.title)}`}
                      className="btn btn-crimson"
                    >
                      <i className="bi bi-bookmark-heart me-2" />
                      Đặt vé / Giữ chỗ
                    </Link>
                    <Link to="/shows" className="btn btn-stage-outline">
                      Xem tất cả show
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Quick Navigation Showcase */}
      <section className="stage-section">
        <div className="container">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
            <div>
              <span className="stage-kicker mb-2">KHÁM PHÁ KHÔNG GIAN</span>
              <h2 className="font-display display-5 text-ivory mb-0">
                Thế giới nghệ thuật Hosana Studio
              </h2>
            </div>
            <p className="text-stage-muted mb-0" style={{ maxWidth: '420px' }}>
              Chạm vào từng mảnh ghép tạo nên bản sắc âm nhạc và sân khấu của ban nhạc.
            </p>
          </div>

          <div className="row g-4">
            {QUICK_LINKS.map((item) => (
              <div className="col-md-6 col-lg-4" key={item.to}>
                <Link to={item.to} className="text-decoration-none d-block h-100">
                  <div className="stage-card stage-card-hover p-4 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div
                        className="d-inline-flex align-items-center justify-content-center rounded-3 mb-3"
                        style={{
                          width: '48px',
                          height: '48px',
                          background:
                            item.accent === 'crimson'
                              ? 'rgba(239, 43, 79, 0.14)'
                              : 'rgba(247, 198, 94, 0.14)',
                          border:
                            item.accent === 'crimson'
                              ? '1px solid rgba(239, 43, 79, 0.4)'
                              : '1px solid rgba(247, 198, 94, 0.4)'
                        }}
                      >
                        <i
                          className={`bi ${item.icon} fs-4 ${
                            item.accent === 'crimson' ? 'text-crimson' : 'text-gold'
                          }`}
                        />
                      </div>
                      <h3 className="font-display fs-3 text-ivory mb-2">{item.title}</h3>
                      <p className="small text-stage-muted mb-3">{item.desc}</p>
                    </div>
                    <div className="small font-mono text-gold d-inline-flex align-items-center gap-2">
                      <span>Khám phá ngay</span>
                      <i className="bi bi-arrow-right" />
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
