import { useState } from 'react';
import { getSafeUrl } from '../utils/safeUrl';

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'HS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function MemberAvatar({ member }) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeAvatarUrl = getSafeUrl(member.avatarUrl);

  if (safeAvatarUrl && !imgFailed) {
    return (
      <div className="member-avatar-box">
        <img
          src={safeAvatarUrl}
          alt={member.name}
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  return (
    <div className="member-avatar-box">
      <div className="initials-emblem">{getInitials(member.name)}</div>
    </div>
  );
}

export default function BandPage({ content }) {
  const story = content?.band?.story || {};
  const members = Array.isArray(content?.band?.members) ? content.band.members : [];
  const paragraphs = Array.isArray(story.paragraphs) ? story.paragraphs : [];
  const pillars = Array.isArray(story.pillars) ? story.pillars : [];

  return (
    <div className="stage-section">
      <div className="container">
        {/* Artistic Story */}
        <div className="row g-5 align-items-center mb-5">
          <div className="col-lg-7">
            <span className="stage-kicker mb-3">
              <i className="bi bi-feather" />
              CÂU CHUYỆN NGHỆ THUẬT
            </span>
            <h1 className="font-display display-4 text-ivory mb-3">
              {story.title || 'Hành trình ánh sáng & thanh âm của Hosana Studio'}
            </h1>
            {story.subtitle && (
              <p className="lead text-gold mb-4" style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem' }}>
                {story.subtitle}
              </p>
            )}
            <div className="d-flex flex-column gap-3 text-stage-muted">
              {paragraphs.map((text, idx) => (
                <p className="mb-0" key={idx}>
                  {text}
                </p>
              ))}
            </div>
          </div>

          <div className="col-lg-5">
            <div className="spotlight-card">
              <div className="spotlight-logo-wrap mb-3">
                <img src="/logo.jpg" alt="Hosana Studio Stage Identity" />
              </div>
              <div className="font-mono small text-gold mb-1">TRIẾT LÝ HOSANA STUDIO</div>
              <p className="small text-stage-muted mb-0">
                Mỗi bản phối là cuộc đối thoại giữa gỗ, dây đàn, giọng hát và khoảng tối sân khấu —
                nơi từng chi tiết nhỏ được trân trọng như một tác phẩm độc bản.
              </p>
            </div>
          </div>
        </div>

        {/* Artistic Pillars */}
        {pillars.length > 0 && (
          <div className="row g-4 mb-5">
            {pillars.map((pillar, idx) => (
              <div className="col-md-4" key={`${pillar.title}-${idx}`}>
                <div className="stage-card stage-card-hover p-4 h-100">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <span
                      className="d-inline-flex align-items-center justify-content-center rounded-3"
                      style={{
                        width: '44px',
                        height: '44px',
                        background: 'rgba(247, 198, 94, 0.14)',
                        border: '1px solid rgba(247, 198, 94, 0.36)'
                      }}
                    >
                      <i className={`bi ${pillar.icon || 'bi-stars'} text-gold fs-5`} />
                    </span>
                    <h3 className="font-display fs-3 text-ivory mb-0">{pillar.title}</h3>
                  </div>
                  <p className="small text-stage-muted mb-0">{pillar.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <hr className="stage-divider" />

        {/* Members Grid */}
        <div className="mb-4">
          <span className="stage-kicker mb-2">ĐỘI HÌNH NGHỆ SĨ</span>
          <h2 className="font-display display-5 text-ivory mb-1">
            Những gương mặt tạo nên thanh âm Hosana
          </h2>
          <p className="text-stage-muted mb-0">
            Mỗi thành viên mang đến một sắc thái nhạc cụ và tư duy hòa âm riêng biệt.
          </p>
        </div>

        <div className="row g-4">
          {members.map((member) => (
            <div className="col-md-6 col-lg-3" key={member.id || member.name}>
              <article className="stage-card stage-card-hover h-100 d-flex flex-column">
                <MemberAvatar member={member} />
                <div className="p-4 d-flex flex-column flex-grow-1">
                  <span className="status-pill status-pill--gold align-self-start mb-2">
                    {member.role}
                  </span>
                  <h3 className="font-display fs-3 text-ivory mb-1">{member.name}</h3>
                  {member.instrument && (
                    <div className="font-mono small text-crimson mb-2">{member.instrument}</div>
                  )}
                  <p className="small text-stage-muted flex-grow-1 mb-3">{member.bio}</p>
                  {member.signatureQuote && (
                    <blockquote
                      className="small fst-italic text-ivory opacity-75 ps-3 mb-0"
                      style={{ borderLeft: '2px solid rgba(247, 198, 94, 0.5)' }}
                    >
                      “{member.signatureQuote}”
                    </blockquote>
                  )}
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
