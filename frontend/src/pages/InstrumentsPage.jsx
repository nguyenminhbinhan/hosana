import { useState } from 'react';
import audioEngine from '../services/audioEngine';
import { getSafeUrl } from '../utils/safeUrl';

const CATEGORIES = [
  { key: 'all', label: 'Tất cả' },
  { key: 'strings', label: 'Bộ dây (Strings)' },
  { key: 'keys', label: 'Phím & Synth (Keys)' },
  { key: 'percussion', label: 'Bộ gõ (Percussion)' },
  { key: 'studio', label: 'Phòng thu (Studio)' }
];

const CATEGORY_LABELS = {
  strings: 'Bộ dây',
  keys: 'Phím & Synth',
  percussion: 'Bộ gõ',
  studio: 'Phòng thu'
};

function CategorySvg({ category }) {
  if (category === 'strings') {
    return (
      <svg viewBox="0 0 120 90" width="96" height="72" fill="none" aria-hidden="true">
        <path
          d="M36 68c-10 0-17-7-17-16 0-7 5-12 10-15 3-2 4-6 3-10-1-5 3-11 10-11s11 6 10 11c-1 4 0 8 3 10 5 3 10 8 10 15 0 9-7 16-17 16H36z"
          stroke="#f7c65e"
          strokeWidth="2.4"
        />
        <circle cx="42" cy="48" r="6" stroke="#ef2b4f" strokeWidth="2.2" />
        <line x1="56" y1="36" x2="102" y2="12" stroke="#f7f4ee" strokeWidth="3" strokeLinecap="round" />
        <circle cx="104" cy="11" r="4" fill="#f7c65e" />
      </svg>
    );
  }
  if (category === 'keys') {
    return (
      <svg viewBox="0 0 120 90" width="96" height="72" fill="none" aria-hidden="true">
        <rect x="14" y="22" width="92" height="48" rx="7" stroke="#f7c65e" strokeWidth="2.4" />
        <line x1="32" y1="22" x2="32" y2="70" stroke="#f7f4ee" strokeOpacity="0.45" />
        <line x1="50" y1="22" x2="50" y2="70" stroke="#f7f4ee" strokeOpacity="0.45" />
        <line x1="68" y1="22" x2="68" y2="70" stroke="#f7f4ee" strokeOpacity="0.45" />
        <line x1="86" y1="22" x2="86" y2="70" stroke="#f7f4ee" strokeOpacity="0.45" />
        <rect x="26" y="22" width="11" height="26" rx="2" fill="#ef2b4f" />
        <rect x="44" y="22" width="11" height="26" rx="2" fill="#ef2b4f" />
        <rect x="80" y="22" width="11" height="26" rx="2" fill="#ef2b4f" />
      </svg>
    );
  }
  if (category === 'percussion') {
    return (
      <svg viewBox="0 0 120 90" width="96" height="72" fill="none" aria-hidden="true">
        <circle cx="60" cy="48" r="24" stroke="#f7c65e" strokeWidth="2.6" />
        <circle cx="60" cy="48" r="14" stroke="#ef2b4f" strokeWidth="2" strokeDasharray="4 4" />
        <line x1="22" y1="20" x2="49" y2="41" stroke="#f7f4ee" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="98" y1="20" x2="71" y2="41" stroke="#f7f4ee" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 90" width="96" height="72" fill="none" aria-hidden="true">
      <rect x="46" y="16" width="28" height="42" rx="14" stroke="#f7c65e" strokeWidth="2.4" />
      <path d="M35 45c0 14 11 24 25 24s25-10 25-24" stroke="#ef2b4f" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="60" y1="69" x2="60" y2="80" stroke="#f7f4ee" strokeWidth="2.4" />
      <line x1="44" y1="80" x2="76" y2="80" stroke="#f7c65e" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export default function InstrumentsPage({ content }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedInstrument, setSelectedInstrument] = useState(null);
  const [previewId, setPreviewId] = useState(null);

  const instruments = Array.isArray(content?.instruments) ? content.instruments : [];
  const filtered =
    activeCategory === 'all'
      ? instruments
      : instruments.filter((item) => item.category === activeCategory);

  const handlePreview = (item) => {
    audioEngine.playInstrumentPreview(item.soundProfile || 'acoustic');
    setPreviewId(item.id);
    setTimeout(() => {
      setPreviewId((curr) => (curr === item.id ? null : curr));
    }, 1800);
  };

  return (
    <div className="stage-section">
      <div className="container">
        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-4 mb-5">
          <div>
            <span className="stage-kicker mb-2">
              <i className="bi bi-sliders2" />
              THIẾT BỊ &amp; ÂM SẮC
            </span>
            <h1 className="font-display display-4 text-ivory mb-2">
              Bộ sưu tập nhạc cụ &amp; Phòng thu
            </h1>
            <p className="text-stage-muted mb-0" style={{ maxWidth: '620px' }}>
              Khám phá chuỗi tín hiệu analog đặc trưng của Hosana Studio và nghe thử âm sắc tổng hợp
              trực tiếp bằng Web Audio API.
            </p>
          </div>

          <div className="stage-filter-pills">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                className={`stage-filter-btn ${activeCategory === cat.key ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.key)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="stage-card p-5 text-center">
            <i className="bi bi-music-note-list fs-1 text-gold d-block mb-2" />
            <p className="text-stage-muted mb-0">
              Chưa có nhạc cụ nào thuộc danh mục này.
            </p>
          </div>
        ) : (
          <div className="row g-4">
            {filtered.map((item) => {
              const isPreviewing = previewId === item.id;
              return (
                <div className="col-md-6 col-lg-4" key={item.id || item.name}>
                  <article className="stage-card stage-card-hover h-100 d-flex flex-column">
                    <div className="member-avatar-box">
                      {getSafeUrl(item.imageUrl) ? (
                        <img src={getSafeUrl(item.imageUrl)} alt={item.name} />
                      ) : (
                        <CategorySvg category={item.category} />
                      )}
                    </div>

                    <div className="p-4 d-flex flex-column flex-grow-1">
                      <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                        <span className="status-pill status-pill--gold">
                          {CATEGORY_LABELS[item.category] || item.category}
                        </span>
                        {item.artist && (
                          <span className="small text-stage-muted font-mono">
                            {item.artist}
                          </span>
                        )}
                      </div>

                      <h3 className="font-display fs-3 text-ivory mb-2">{item.name}</h3>

                      {item.signalChain && (
                        <div
                          className="font-mono small text-gold p-2 rounded-3 mb-3"
                          style={{
                            background: 'rgba(247, 198, 94, 0.06)',
                            border: '1px solid rgba(247, 198, 94, 0.16)',
                            fontSize: '0.75rem'
                          }}
                        >
                          {item.signalChain}
                        </div>
                      )}

                      <p className="small text-stage-muted flex-grow-1 mb-4">
                        {item.description}
                      </p>

                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className={`btn ${isPreviewing ? 'btn-crimson' : 'btn-gold'} btn-sm flex-grow-1`}
                          onClick={() => handlePreview(item)}
                        >
                          <i className={`bi ${isPreviewing ? 'bi-soundwave' : 'bi-volume-up'} me-2`} />
                          {isPreviewing ? 'Đang phát âm sắc...' : 'Nghe thử âm sắc'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-stage-outline btn-sm"
                          onClick={() => setSelectedInstrument(item)}
                        >
                          Chi tiết
                        </button>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Instrument Specs Modal */}
      {selectedInstrument && (
        <div className="stage-modal-backdrop" onClick={() => setSelectedInstrument(null)}>
          <div
            className="stage-modal-dialog p-4"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
              <div>
                <span className="status-pill status-pill--gold mb-2">
                  {CATEGORY_LABELS[selectedInstrument.category] || selectedInstrument.category}
                </span>
                <h3 className="font-display fs-2 text-ivory mb-0">
                  {selectedInstrument.name}
                </h3>
              </div>
              <button
                type="button"
                className="btn btn-stage-outline btn-sm"
                onClick={() => setSelectedInstrument(null)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            {getSafeUrl(selectedInstrument.imageUrl) && (
              <div className="rounded-4 overflow-hidden mb-3" style={{ maxHeight: '260px' }}>
                <img
                  src={getSafeUrl(selectedInstrument.imageUrl)}
                  alt={selectedInstrument.name}
                  style={{ width: '100%', height: '260px', objectFit: 'cover' }}
                />
              </div>
            )}

            <p className="text-stage-muted mb-3">{selectedInstrument.description}</p>

            {selectedInstrument.signalChain && (
              <div className="mb-3">
                <div className="font-mono small text-gold mb-1">SIGNAL CHAIN</div>
                <div className="p-2 px-3 rounded-3 bg-black bg-opacity-50 font-mono small text-ivory">
                  {selectedInstrument.signalChain}
                </div>
              </div>
            )}

            <h5 className="font-mono text-uppercase small text-gold mt-4 mb-2">
              Thông số kỹ thuật
            </h5>
            {selectedInstrument.specs && Object.keys(selectedInstrument.specs).length > 0 ? (
              <div className="table-responsive">
                <table className="table table-stage table-sm align-middle mb-0">
                  <tbody>
                    {Object.entries(selectedInstrument.specs).map(([key, val]) => (
                      <tr key={key}>
                        <th style={{ width: '36%' }}>{key}</th>
                        <td className="text-ivory">{val}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="small text-stage-muted mb-0">Chưa có thông số chi tiết.</p>
            )}

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button
                type="button"
                className="btn btn-gold btn-sm"
                onClick={() => handlePreview(selectedInstrument)}
              >
                <i className="bi bi-volume-up me-2" />
                Nghe thử âm sắc
              </button>
              <button
                type="button"
                className="btn btn-stage-outline btn-sm"
                onClick={() => setSelectedInstrument(null)}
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
