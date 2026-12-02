'use client';

import { useState } from 'react';
import { Lightbox } from './Lightbox';
import { colors, fontSizes } from '../lib/tokens';
import type { Project } from '../data/projects';

const pill = {
  fontFamily:    'var(--font-redaction)',
  fontSize:      fontSizes.label,
  letterSpacing: '0.01em',
  color:         colors.textMuted,
  border:        `1px solid ${colors.rule}`,
  padding:       '2px 8px',
} as const;

/**
 * Screenshots fit within the card at any aspect ratio: portrait phone captures
 * are bounded by height, wide desktop captures by width, and the frame tracks
 * the image rather than the other way round.
 */
const screenshotStyle = {
  // Both dimensions are caps rather than fixed sizes, so the frame is always
  // the size of the image inside it. A fixed height plus a capped width leaves
  // empty bands above and below anything that is not tall and narrow.
  maxHeight:    '300px',
  maxWidth:     '100%',
  height:       'auto',
  width:        'auto',
  borderRadius: '12px',
  border:       `1px solid ${colors.rule}`,
  cursor:       'zoom-in',
};

/**
 * The arrows sit beside the image, so the image cannot also be 100% of the
 * row or the row overflows the card and the whole group shifts off centre.
 */
const carouselRow = {
  display:        'flex',
  alignItems:     'center',
  justifyContent: 'center',
  gap:            '8px',
  width:          '100%',
  minWidth:       0,
} as const;

const arrowStyle = { fontSize: '20px', flexShrink: 0 } as const;

const linkStyle = {
  fontFamily:     'var(--font-redaction)',
  fontSize:       fontSizes.label,
  letterSpacing:  '0.06em',
  textDecoration: 'none',
  background:     'none',
  border:         'none',
  padding:        0,
  cursor:         'pointer',
} as const;

interface Props { project: Project; }

export function ProjectCard({ project }: Props) {
  // Desktop inline carousel
  const [showCarousel, setShowCarousel] = useState(false);
  const [desktopIdx,   setDesktopIdx]   = useState(0);

  // Mobile modal
  const [open,      setOpen]      = useState(false);
  const [modalIdx,  setModalIdx]  = useState(0);

  // Full-size viewer, shared by both layouts
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const images     = project.images ?? [];
  const accent     = project.accentColor;
  // borderColor tints the frame only, for colours too dark to read as text.
  const frame      = project.borderColor ?? accent;
  const border     = frame ?? colors.rule;
  const titleC     = accent ?? colors.text;
  const bgTint     = frame ? `${frame}0d` : 'transparent';
  const cardTitleSize = project.title.length >= 13 ? '15px' : '20px';

  function prevDesktop() { setDesktopIdx((i) => (i - 1 + images.length) % images.length); }
  function nextDesktop() { setDesktopIdx((i) => (i + 1) % images.length); }
  function prevModal()   { setModalIdx((i)   => (i - 1 + images.length) % images.length); }
  function nextModal()   { setModalIdx((i)   => (i + 1) % images.length); }

  const tags = (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
      {project.tags.map((tag) => (
        <span key={tag} data-testid="project-tag" style={pill}>{tag}</span>
      ))}
    </div>
  );

  return (
    <div id={project.id} className="project-card" data-testid="project-card">

      {/* ─── Desktop: full card ─── */}
      <div
        className="desktop-block"
        style={{
          border:          `1px solid ${border}`,
          backgroundColor: bgTint,
          padding:         '20px',
          gap:             '10px',
          height:          '100%',
        }}
      >
        <h3
          style={{
            fontFamily: 'var(--font-redaction)',
            fontSize:   cardTitleSize,
            fontWeight: 700,
            color:      titleC,
          }}
        >
          {project.title}
        </h3>
        <p style={{ fontSize: '13px', color: colors.textMuted, lineHeight: 1.6 }}>
          {project.description}
        </p>
        {tags}
        <div style={{ display: 'flex', gap: '16px', marginTop: '2px' }}>
          {project.github && (
            <a href={project.github} target="_blank" rel="noopener noreferrer"
               data-testid="project-github-link" style={{ ...linkStyle, color: colors.text }}>
              GITHUB
            </a>
          )}
          {project.demo && (
            <a href={project.demo} target="_blank" rel="noopener noreferrer"
               data-testid="project-demo-link" style={{ ...linkStyle, color: colors.textMuted }}>
              DEMO
            </a>
          )}
          {images.length > 0 && (
            <button
              onClick={() => { setShowCarousel((v) => !v); setDesktopIdx(0); }}
              style={{ ...linkStyle, color: colors.textMuted }}
            >
              {showCarousel ? 'HIDE' : 'PREVIEW'}
            </button>
          )}
        </div>
        {showCarousel && images.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
            <div style={carouselRow}>
              {images.length > 1 && (
                <button onClick={prevDesktop} aria-label="Previous screenshot"
                        style={{ ...linkStyle, color: colors.textMuted, ...arrowStyle }}>‹</button>
              )}
              <img
                data-testid="project-screenshot"
                src={images[desktopIdx]}
                alt={`${project.title} screenshot ${desktopIdx + 1}`}
                onClick={() => setLightboxIdx(desktopIdx)}
                style={screenshotStyle}
              />
              {images.length > 1 && (
                <button onClick={nextDesktop} aria-label="Next screenshot"
                        style={{ ...linkStyle, color: colors.textMuted, ...arrowStyle }}>›</button>
              )}
            </div>
            {images.length > 1 && (
              <div style={{ display: 'flex', gap: '6px' }}>
                {images.map((_, i) => (
                  <button key={i} onClick={() => setDesktopIdx(i)} style={{
                    width: '6px', height: '6px', borderRadius: '50%',
                    border: 'none', cursor: 'pointer', padding: 0,
                    backgroundColor: i === desktopIdx ? colors.text : colors.rule,
                  }} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─── Mobile: compact card ─── */}
      <div
        className="mobile-block"
        onClick={() => { setModalIdx(0); setOpen(true); }}
        style={{
          border:          `1px solid ${border}`,
          backgroundColor: bgTint,
          padding:         '16px',
          gap:             '10px',
          cursor:          'pointer',
        }}
      >
        <h3 style={{ fontFamily: 'var(--font-redaction)', fontSize: cardTitleSize, fontWeight: 700, color: titleC }}>
          {project.title}
        </h3>
        {tags}
        <div style={{ display: 'flex', gap: '10px' }}>
          {project.github  && <span style={{ ...linkStyle, color: colors.textMuted }}>GITHUB</span>}
          {project.demo    && <span style={{ ...linkStyle, color: colors.textMuted }}>DEMO</span>}
          {images.length > 0 && <span style={{ ...linkStyle, color: colors.textMuted }}>PREVIEW</span>}
        </div>
      </div>

      {/* ─── Mobile modal ─── */}
      {open && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div onClick={() => setOpen(false)} style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.85)' }} />
          <div style={{
            position: 'relative', backgroundColor: colors.surface, border: `1px solid ${border}`,
            width: '100%', maxWidth: '520px', maxHeight: '85vh', overflowY: 'auto',
            padding: '28px 24px', display: 'flex', flexDirection: 'column', gap: '16px',
          }}>
            <button onClick={() => setOpen(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-redaction)', fontSize: '14px', color: colors.textMuted }}>✕</button>
            <h3 style={{ fontFamily: 'var(--font-redaction)', fontSize: cardTitleSize, fontWeight: 700, color: titleC, paddingRight: '24px' }}>
              {project.title}
            </h3>
            <p style={{ fontSize: '13px', color: colors.textMuted, lineHeight: 1.6 }}>{project.description}</p>
            {tags}
            <div style={{ display: 'flex', gap: '16px' }}>
              {project.github && (
                <a href={project.github} target="_blank" rel="noopener noreferrer"
                   data-testid="project-github-link" style={{ ...linkStyle, color: colors.text }}>GITHUB</a>
              )}
              {project.demo && (
                <a href={project.demo} target="_blank" rel="noopener noreferrer"
                   data-testid="project-demo-link" style={{ ...linkStyle, color: colors.textMuted }}>DEMO</a>
              )}
            </div>
            {images.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                <div style={carouselRow}>
                  {images.length > 1 && (
                    <button onClick={prevModal} aria-label="Previous screenshot"
                            style={{ ...linkStyle, color: colors.textMuted, ...arrowStyle }}>‹</button>
                  )}
                  <img data-testid="project-screenshot"
                    src={images[modalIdx]} alt={`${project.title} screenshot ${modalIdx + 1}`}
                    onClick={() => setLightboxIdx(modalIdx)}
                    style={screenshotStyle} />
                  {images.length > 1 && (
                    <button onClick={nextModal} aria-label="Next screenshot"
                            style={{ ...linkStyle, color: colors.textMuted, ...arrowStyle }}>›</button>
                  )}
                </div>
                {images.length > 1 && (
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {images.map((_, i) => (
                      <button key={i} onClick={() => setModalIdx(i)} style={{
                        width: '6px', height: '6px', borderRadius: '50%', border: 'none',
                        cursor: 'pointer', padding: 0,
                        backgroundColor: i === modalIdx ? colors.text : colors.rule,
                      }} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {lightboxIdx !== null && (
        <Lightbox
          images={images}
          index={lightboxIdx}
          title={project.title}
          onClose={() => setLightboxIdx(null)}
          onIndexChange={setLightboxIdx}
        />
      )}
    </div>
  );
}
