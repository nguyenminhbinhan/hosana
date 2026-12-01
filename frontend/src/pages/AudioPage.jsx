import { useEffect, useRef, useState } from 'react';
import audioEngine from '../services/audioEngine';
import { getSafeAudioUrl, getSafeUrl } from '../utils/safeUrl';

const MODE_LABELS = {
  ambient: 'Ambient Stage',
  acoustic: 'Acoustic Live',
  electric: 'Noir Electric',
  piano: 'Grand Piano',
  synth: 'Analog Synth'
};

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function AudioPage({ content }) {
  const canvasRef = useRef(null);
  const [audioState, setAudioState] = useState(audioEngine.getState());

  const tracks = Array.isArray(content?.audio) ? content.audio : [];
  const activeTrack =
    tracks.find((t) => t.id === audioState.currentTrackId) || tracks[0] || null;

  useEffect(() => {
    return audioEngine.subscribe(setAudioState);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId;
    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const renderVisualizer = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const data = audioEngine.getSpectrumData();
      const barCount = Math.min(48, data.length);
      const step = w / barCount;
      const barWidth = Math.max(4, step * 0.62);

      for (let i = 0; i < barCount; i += 1) {
        const raw = data[i] || 0;
        const normalized = Math.max(0.06, raw / 255);
        const barHeight = normalized * (h - 24);
        const x = i * step + (step - barWidth) / 2;
        const y = h - barHeight - 10;

        const grad = ctx.createLinearGradient(x, y, x, h);
        grad.addColorStop(0, '#ef2b4f');
        grad.addColorStop(0.55, '#f7c65e');
        grad.addColorStop(1, 'rgba(247, 198, 94, 0.18)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(x, y, barWidth, barHeight, 4);
        } else {
          ctx.rect(x, y, barWidth, barHeight);
        }
        ctx.fill();
      }

      rafId = requestAnimationFrame(renderVisualizer);
    };

    renderVisualizer();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const activeHasRealAudio = Boolean(activeTrack && getSafeAudioUrl(activeTrack.audioUrl || ''));
  const isActiveTrackCurrent = Boolean(
    activeTrack && audioState.currentTrackId === activeTrack.id
  );
  const isActiveTrackPlaying = Boolean(isActiveTrackCurrent && audioState.isPlayingTrack);
  const currentTime = isActiveTrackCurrent ? audioState.progress?.currentTime || 0 : 0;
  const duration = isActiveTrackCurrent ? audioState.progress?.duration || 0 : 0;
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="stage-section">
      <div className="container">
        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-3 mb-5">
          <div>
            <span className="stage-kicker mb-2">
              <i className="bi bi-soundwave" />
              LIVE STUDIO JUKEBOX
            </span>
            <h1 className="font-display display-4 text-ivory mb-2">
              Không gian Âm thanh Hosana
            </h1>
            <p className="text-stage-muted mb-0" style={{ maxWidth: '620px' }}>
              Nghe trực tiếp các bản thu tại phòng thu hoặc hòa âm tổng hợp theo thời gian thực qua
              Web Audio API kèm dải tần ánh sáng sân khấu.
            </p>
          </div>

          <button
            type="button"
            className={`btn ${audioState.ambientActive ? 'btn-crimson' : 'btn-stage-outline'}`}
            onClick={() => audioEngine.toggleAmbient()}
          >
            <i className="bi bi-stars me-2" />
            {audioState.ambientActive ? 'Tắt âm nền sân khấu' : 'Bật âm nền sân khấu'}
          </button>
        </div>

        {/* Active Jukebox Deck */}
        {activeTrack && (
          <div className="spotlight-card mb-5">
            <div className="row g-4 align-items-center">
              <div className="col-lg-5 d-flex align-items-center gap-3 gap-sm-4">
                <div
                  className={`vinyl-disc ${isActiveTrackPlaying ? 'is-spinning' : ''}`}
                >
                  <img
                    src={getSafeUrl(activeTrack.coverUrl) || '/logo.jpg'}
                    alt={activeTrack.title}
                  />
                </div>
                <div className="overflow-hidden flex-grow-1">
                  <span
                    className={`status-pill mb-2 ${
                      activeHasRealAudio ? 'status-pill--upcoming' : 'status-pill--gold'
                    }`}
                  >
                    <i
                      className={`bi ${
                        activeHasRealAudio ? 'bi-vinyl-fill' : 'bi-cpu'
                      }`}
                    />
                    {activeHasRealAudio ? 'Bản thu thực tế' : 'Âm thanh mô phỏng Studio'}
                  </span>
                  <h2 className="font-display fs-2 text-ivory mb-1 text-truncate">
                    {activeTrack.title}
                  </h2>
                  <div className="small text-stage-muted mb-2">
                    {activeTrack.artist || 'Hosana Studio'} · {activeTrack.album || 'Studio Session'}
                  </div>
                  <div className="d-flex flex-wrap gap-2 font-mono small text-gold mb-3">
                    {activeTrack.mode && (
                      <span>{MODE_LABELS[activeTrack.mode] || activeTrack.mode}</span>
                    )}
                    {activeTrack.bpm && <span>· {activeTrack.bpm} BPM</span>}
                    {activeTrack.key && <span>· Key {activeTrack.key}</span>}
                  </div>

                  {/* Live progress & seek bar for real audio files */}
                  {activeHasRealAudio && (
                    <div className="mb-3">
                      <input
                        type="range"
                        className="stage-range-slider"
                        min={0}
                        max={duration > 0 ? duration : 100}
                        step={0.1}
                        value={isActiveTrackCurrent && duration > 0 ? currentTime : 0}
                        disabled={!isActiveTrackCurrent || duration <= 0}
                        onChange={(e) => audioEngine.seekTo(Number(e.target.value))}
                        style={{
                          background: `linear-gradient(90deg, #f7c65e ${progressPct}%, rgba(247,244,238,0.14) ${progressPct}%)`
                        }}
                        aria-label="Thanh tua tiến trình bản thu"
                      />
                      <div className="d-flex justify-content-between font-mono small text-stage-muted mt-1" style={{ fontSize: '0.75rem' }}>
                        <span className="text-gold">{formatTime(currentTime)}</span>
                        <span>
                          {duration > 0 ? formatTime(duration) : activeTrack.duration || '00:00'}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="d-flex flex-wrap gap-2">
                    <button
                      type="button"
                      className={`btn btn-sm ${isActiveTrackPlaying ? 'btn-crimson' : 'btn-gold'}`}
                      onClick={() => audioEngine.toggleTrack(activeTrack)}
                    >
                      <i
                        className={`bi ${
                          isActiveTrackPlaying ? 'bi-pause-fill' : 'bi-play-fill'
                        } me-1`}
                      />
                      {isActiveTrackPlaying
                        ? 'Tạm dừng'
                        : isActiveTrackCurrent
                          ? 'Tiếp tục'
                          : 'Phát ngay'}
                    </button>
                    {isActiveTrackCurrent && (
                      <button
                        type="button"
                        className="btn btn-stage-outline btn-sm"
                        onClick={() => audioEngine.stopTrack()}
                      >
                        <i className="bi bi-stop-fill me-1" />
                        Dừng
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-lg-7">
                <canvas
                  ref={canvasRef}
                  className="visualizer-canvas"
                  aria-label="Biểu đồ tần số âm thanh"
                />
              </div>
            </div>
          </div>
        )}

        {/* Track List */}
        {tracks.length === 0 ? (
          <div className="stage-card p-5 text-center">
            <p className="text-stage-muted mb-0">Chưa có bản thu âm nào được đăng tải.</p>
          </div>
        ) : (
          <div className="row g-3">
            {tracks.map((track, idx) => {
              const hasRealAudio = Boolean(getSafeAudioUrl(track.audioUrl || ''));
              const isCurrent = audioState.currentTrackId === track.id;
              const isPlaying = isCurrent && audioState.isPlayingTrack;

              return (
                <div className="col-12" key={track.id || track.title}>
                  <div
                    className={`stage-card p-3 p-md-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 ${
                      isPlaying ? 'stage-card-crimson' : ''
                    }`}
                  >
                    <div className="d-flex align-items-center gap-3">
                      <button
                        type="button"
                        className={`btn rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 ${
                          isPlaying ? 'btn-crimson' : 'btn-gold'
                        }`}
                        style={{ width: '48px', height: '48px', padding: 0 }}
                        onClick={() => audioEngine.toggleTrack(track)}
                        aria-label={isPlaying ? `Tạm dừng ${track.title}` : `Phát ${track.title}`}
                      >
                        <i className={`bi ${isPlaying ? 'bi-pause-fill' : 'bi-play-fill'} fs-4`} />
                      </button>

                      <div>
                        <div className="d-flex flex-wrap align-items-center gap-2">
                          <span className="font-mono small text-gold">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <h3 className="font-display fs-4 text-ivory mb-0">{track.title}</h3>
                          <span
                            className={`status-pill ${
                              hasRealAudio ? 'status-pill--upcoming' : 'status-pill--gold'
                            }`}
                          >
                            {hasRealAudio ? 'Bản thu thực tế' : 'Âm thanh mô phỏng Studio'}
                          </span>
                          {!hasRealAudio && track.mode && (
                            <span className="status-pill status-pill--past">
                              {MODE_LABELS[track.mode] || track.mode}
                            </span>
                          )}
                        </div>
                        <div className="small text-stage-muted mt-1">
                          {track.artist || 'Hosana Studio'}
                          {track.description ? ` — ${track.description}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center gap-3 font-mono small text-stage-muted flex-shrink-0">
                      {track.key && <span className="text-ivory">Key {track.key}</span>}
                      {track.bpm && <span>{track.bpm} BPM</span>}
                      <span className="text-gold">
                        {isCurrent && hasRealAudio && audioState.progress?.duration > 0
                          ? `${formatTime(audioState.progress.currentTime)} / ${formatTime(audioState.progress.duration)}`
                          : track.duration || '04:00'}
                      </span>
                      {isCurrent && (
                        <button
                          type="button"
                          className="btn btn-stage-outline btn-sm py-1 px-2"
                          onClick={() => audioEngine.stopTrack()}
                          title="Dừng phát"
                          aria-label={`Dừng ${track.title}`}
                        >
                          <i className="bi bi-stop-fill" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
