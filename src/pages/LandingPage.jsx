import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { boardwalk, cork, retroPc } from '../images';


const FONT_MAIN = "'Proxima Nova', system-ui, -apple-system, 'Segoe UI', sans-serif";

// Paired positions — each pair is [left, right] so cards always fill symmetrically
const LEFT_SLOTS = [
  { left: '1%',  top: '5%',   w: 150, h: 190, rotate: -4 },
  { left: '13%', top: '2%',   w: 130, h: 170, rotate: 3 },
  { left: '3%',  top: '42%',  w: 140, h: 180, rotate: 2 },
  { left: '14%', top: '48%',  w: 120, h: 155, rotate: -6 },
  { left: '5%',  top: '76%',  w: 135, h: 170, rotate: 5 },
];
const RIGHT_SLOTS = [
  { right: '1%', top: '3%',   w: 145, h: 185, rotate: 5 },
  { right: '13%',top: '6%',   w: 125, h: 165, rotate: -3 },
  { right: '4%', top: '44%',  w: 140, h: 175, rotate: -5 },
  { right: '15%',top: '50%',  w: 130, h: 160, rotate: 4 },
  { right: '6%', top: '78%',  w: 138, h: 172, rotate: -2 },
];

function LandingPage() {
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('boardwalk_suggestions') || '[]');
      setSuggestions(stored);
    } catch { /* ignore */ }
  }, []);

  // Collect all product thumbnails from suggestions
  const allThumbs = [];
  suggestions.forEach((s) => {
    (s.products || []).forEach((p) => {
      if (p.thumbnail) {
        allThumbs.push({ img: p.thumbnail, title: p.title, label: s.label, link: p.link });
      }
    });
  });

  // Distribute evenly: alternate left, right so it's always symmetric
  const maxPerSide = Math.min(LEFT_SLOTS.length, RIGHT_SLOTS.length);
  const perSide = Math.min(Math.floor(allThumbs.length / 2), maxPerSide);
  const leftCards = allThumbs.slice(0, perSide);
  const rightCards = allThumbs.slice(perSide, perSide * 2);

  const cards = [];
  for (let i = 0; i < perSide; i++) {
    cards.push({ ...leftCards[i], slot: LEFT_SLOTS[i] });
    cards.push({ ...rightCards[i], slot: RIGHT_SLOTS[i] });
  }

  return (
    <main
      style={{
        backgroundImage: `url(${cork})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        height: 'calc(100vh - 36px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: FONT_MAIN,
      }}
    >
      {/* Boardwalk ransom-note title */}
      <img
        src={boardwalk}
        alt="Boardwalk"
        style={{
          width: '900px',
          maxWidth: '92vw',
          marginTop: '1.5rem',
          pointerEvents: 'none',
          position: 'relative',
          zIndex: 2,
          flexShrink: 0,
        }}
      />

      {/* Collage area */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          marginTop: '-2rem',
          flex: 1,
          minHeight: 0,
        }}
      >
        {/* ── Floating Pinterest-style cards ── */}
        {cards.map((card, i) => {
          const slot = card.slot;
          const posStyle = {};
          if (slot.left) posStyle.left = slot.left;
          if (slot.right) posStyle.right = slot.right;
          posStyle.top = slot.top;

          return (
            <a
              key={i}
              href={card.link || '#'}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                position: 'absolute',
                ...posStyle,
                width: slot.w,
                height: slot.h,
                transform: `rotate(${slot.rotate}deg)`,
                zIndex: 3,
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
                cursor: 'pointer',
                textDecoration: 'none',
              }}
            >
              <img
                src={card.img}
                alt={card.title || ''}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
              {/* Aesthetic name overlay on hover */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: '20px 8px 8px',
                  background: 'linear-gradient(transparent, rgba(0,0,0,0.55))',
                  color: '#fff',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  lineHeight: 1.3,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {card.label}
              </div>
            </a>
          );
        })}

        {/* ── Center — Retro PC Monitor ── */}
        <div
          style={{
            position: 'relative',
            width: '880px',
            maxWidth: '65vw',
            margin: '0 auto',
            zIndex: 2,
          }}
        >
          <img
            src={retroPc}
            alt="Retro Computer"
            style={{ width: '100%', position: 'relative', zIndex: 3, pointerEvents: 'none' }}
          />

          {/* Sticky note on screen */}
          <Link
            to="/stylist"
            style={{
              position: 'absolute',
              top: '23%',
              left: '50%',
              transform: 'translate(-50%, -50%) rotate(-2deg)',
              background: '#FFFACD',
              padding: '3% 4%',
              fontFamily: FONT_MAIN,
              fontSize: 'clamp(0.65rem, 1.1vw, 1.15rem)',
              fontWeight: 600,
              color: '#5a4a2a',
              textAlign: 'center',
              textDecoration: 'none',
              lineHeight: 1.5,
              width: '28%',
              boxShadow: '2px 3px 8px rgba(0,0,0,0.2), inset 0 0 20px rgba(0,0,0,0.03)',
              cursor: 'pointer',
              zIndex: 4,
              borderBottom: '3px solid #e8d88c',
            }}
          >
            click me to talk to your personal stylist, Boba!
          </Link>
        </div>
      </div>
    </main>
  );
}

export default LandingPage;
