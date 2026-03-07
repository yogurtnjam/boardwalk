import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { cork } from '../images';

const FONT = "'Proxima Nova', system-ui, -apple-system, 'Segoe UI', sans-serif";

/* ── Film Strip (CSS-only) ── */
function FilmStrip() {
  const sprockets = [];
  for (let i = 0; i < 18; i++) {
    sprockets.push(
      <div key={`l${i}`} className="film-sprocket" style={{ left: 2, top: 4 + i * 16 }} />,
      <div key={`r${i}`} className="film-sprocket" style={{ right: 2, top: 4 + i * 16 }} />,
    );
  }
  return (
    <div className="film-strip">
      <div className="film-strip-bg">
        {sprockets}
        <div className="film-frame" />
        <div className="film-frame" />
        <div className="film-frame" />
        <div className="film-frame" />
      </div>
    </div>
  );
}

/* ── Star decoration ── */
function Star({ style }) {
  return <span className="star-sticker" style={style}>{'\u2605'}</span>;
}

/* ── Single pinned item polaroid ── */
function ItemPolaroid({ item }) {
  const rotate = item.id ? ((parseInt(item.id, 10) % 5) - 2) : 0;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <a
        href={item.link || '#'}
        target="_blank"
        rel="noopener noreferrer"
        className="polaroid"
        style={{
          width: '70%', maxWidth: '240px',
          transform: `rotate(${rotate}deg)`,
          textDecoration: 'none', color: 'inherit',
        }}
      >
        {item.thumbnail && (
          <img
            src={item.thumbnail}
            alt={item.title}
            style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block' }}
          />
        )}
      </a>
      <div style={{
        marginTop: '14px',
        fontFamily: FONT,
        fontSize: 'clamp(0.7rem, 1.2vw, 0.9rem)',
        fontWeight: 600,
        color: '#3a2a1a',
        textAlign: 'center',
        maxWidth: '85%',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}>
        {item.title}
      </div>
      {item.price > 0 && (
        <div style={{ fontSize: '0.75rem', color: '#6b5a48', marginTop: '2px' }}>
          ${item.price.toFixed(2)}
        </div>
      )}
      <div style={{
        marginTop: '4px',
        fontFamily: FONT,
        fontSize: '0.65rem',
        fontStyle: 'italic',
        color: '#8B7355',
      }}>
        {item.label}
      </div>
    </div>
  );
}

/* ── Single book page content ── */
function PageContent({ item, side, pageIndex }) {
  if (!item) {
    return (
      <div className="planner-empty">
        <div className="planner-empty-icon">{'\uD83D\uDCCC'}</div>
        <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>No item pinned here yet</div>
        <Link to="/stylist" style={{ fontSize: '0.75rem', marginTop: '8px', color: '#5C4033', textDecoration: 'underline' }}>
          Ask Boba for ideas
        </Link>
      </div>
    );
  }

  const showFilmStrip = side === 'left' && pageIndex === 0;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {showFilmStrip && <FilmStrip />}

      {/* Star decorations */}
      <Star style={{ position: 'absolute', top: '5%', right: side === 'left' ? '15%' : '10%', transform: 'rotate(15deg)' }} />
      <Star style={{ position: 'absolute', bottom: '8%', left: side === 'left' ? '55%' : '45%', transform: 'rotate(-10deg)', fontSize: '22px' }} />

      {/* Bow decoration */}
      {side === 'right' && (
        <div className="bow-decoration" style={{ position: 'absolute', top: '12%', left: '18%', transform: 'rotate(8deg)' }} />
      )}

      {/* Item polaroid */}
      <div style={{
        position: 'absolute',
        top: side === 'left' ? '12%' : '8%',
        left: side === 'left' ? '18%' : '10%',
        right: '8%',
        bottom: '10%',
      }}>
        <ItemPolaroid item={item} />
      </div>
    </div>
  );
}

/* ── Main Planner Page ── */
function PlannerPage() {
  const [items, setItems] = useState([]);
  const [currentSpread, setCurrentSpread] = useState(0);
  const [flippedPages, setFlippedPages] = useState(new Set());

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('boardwalk_planner_outfits') || '[]');
      setItems(stored);
    } catch { /* ignore */ }
  }, []);

  // Each spread shows 2 items (left + right)
  const totalSpreads = Math.max(1, Math.ceil(items.length / 2));

  const handleNext = () => {
    if (currentSpread >= totalSpreads - 1) return;
    setFlippedPages(prev => new Set([...prev, currentSpread]));
    setTimeout(() => {
      setCurrentSpread(s => s + 1);
    }, 400);
  };

  const handlePrev = () => {
    if (currentSpread <= 0) return;
    const prevSpread = currentSpread - 1;
    setFlippedPages(prev => {
      const next = new Set(prev);
      next.delete(prevSpread);
      return next;
    });
    setTimeout(() => {
      setCurrentSpread(s => s - 1);
    }, 400);
  };

  const leftItem = items[currentSpread * 2] || null;
  const rightItem = items[currentSpread * 2 + 1] || null;
  const nextLeftItem = items[(currentSpread + 1) * 2] || null;
  const nextRightItem = items[(currentSpread + 1) * 2 + 1] || null;

  return (
    <main style={{
      backgroundImage: `url(${cork})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
      height: 'calc(100vh - 36px)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: FONT,
      position: 'relative',
    }}>
      {/* Book */}
      <div className="book-wrapper">
        <div className="book-cover" />

        <div className="book-inner">
          {/* LEFT PAGE — static */}
          <div className="book-page book-page-left">
            <PageContent item={leftItem} side="left" pageIndex={currentSpread} />
          </div>

          {/* RIGHT SIDE — flipping pages container */}
          <div className="book-pages-container">
            {/* Current right page (flippable) */}
            <div className={`flip-page ${flippedPages.has(currentSpread) ? 'flipped' : ''}`}>
              <div className="flip-page-front book-page book-page-right">
                <PageContent item={rightItem} side="right" pageIndex={currentSpread} />
              </div>
              <div className="flip-page-back book-page book-page-left">
                <PageContent item={nextLeftItem} side="left" pageIndex={currentSpread + 1} />
              </div>
            </div>

            {/* Static right page behind */}
            <div className="book-page book-page-right" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}>
              <PageContent item={nextRightItem} side="right" pageIndex={currentSpread + 1} />
            </div>
          </div>
        </div>

        {/* Navigation arrows */}
        <button
          className="planner-nav-btn planner-nav-prev"
          onClick={handlePrev}
          disabled={currentSpread === 0}
          aria-label="Previous page"
        >
          {'\u2039'}
        </button>
        <button
          className="planner-nav-btn planner-nav-next"
          onClick={handleNext}
          disabled={currentSpread >= totalSpreads - 1}
          aria-label="Next page"
        >
          {'\u203A'}
        </button>
      </div>

      {/* Page indicator */}
      <div style={{
        marginTop: '16px',
        fontSize: '0.8rem',
        color: '#8B7355',
        fontFamily: FONT,
        fontWeight: 500,
      }}>
        {items.length > 0
          ? `Page ${currentSpread + 1} of ${totalSpreads}`
          : 'Your planner is empty'}
      </div>
    </main>
  );
}

export default PlannerPage;
