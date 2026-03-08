import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { cork, plannerCover } from '../images';
import { play } from '../utils/sounds';

const FONT = "'Proxima Nova', system-ui, -apple-system, 'Segoe UI', sans-serif";

let _uid = 0;
function uid() { return `deco_${Date.now()}_${++_uid}`; }

const iconModules = import.meta.glob('../../Images/icons/icon*.png', { eager: true });
const STICKERS = Object.entries(iconModules)
  .map(([path, mod]) => {
    const match = path.match(/icon(\d+)\.png$/);
    const num = match ? parseInt(match[1], 10) : 0;
    return { id: `icon${num}`, src: mod.default, num };
  })
  .sort((a, b) => a.num - b.num);

const STICKERS_PER_PAGE = 13;
const PAGE_LABELS = ['Stamps', 'Pins', 'Creatures', 'Flora', 'Bits'];

function findStickerDef(itemId) {
  return STICKERS.find(s => s.id === itemId) || null;
}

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

function PlacedDecoration({ deco, onDragStart, onDelete, onResizeStart, editingNote, onStartEditNote, onUpdateNote }) {
  const decoType = deco.type || 'sticker';

  const baseStyle = {
    left: `${deco.x}%`,
    top: `${deco.y}%`,
    transform: `rotate(${deco.rotation}deg) scale(${deco.scale})`,
  };

  let content;
  if (decoType === 'photo') {
    content = <img src={deco.src} alt="" className="placed-deco-photo-img" draggable={false} />;
  } else if (decoType === 'note') {
    const isEditing = editingNote === deco.uid;
    content = isEditing ? (
      <textarea
        className="placed-deco-note-textarea"
        defaultValue={deco.text || ''}
        autoFocus
        onBlur={(e) => onUpdateNote(deco.uid, e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onUpdateNote(deco.uid, e.target.value); } }}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
      />
    ) : (
      <div
        className="placed-deco-note-text"
        onDoubleClick={(e) => { e.stopPropagation(); onStartEditNote(deco.uid); }}
      >
        {deco.text || 'Double-click to edit'}
      </div>
    );
  } else {
    const def = findStickerDef(deco.itemId);
    if (!def) return null;
    content = <img src={def.src} alt="" className="placed-deco-sticker-img" draggable={false} />;
  }

  return (
    <div
      className={`placed-decoration${deco.fresh ? ' deco-pop-in' : ''}${decoType === 'note' ? ' placed-note' : ''}${decoType === 'photo' ? ' placed-photo' : ''}`}
      style={baseStyle}
      onMouseDown={(e) => { e.stopPropagation(); onDragStart(e, deco.uid); }}
    >
      {content}
      <button
        className="deco-delete"
        onClick={(e) => { e.stopPropagation(); onDelete(deco.uid); }}
        aria-label="Delete decoration"
      >
        {'\u00D7'}
      </button>
      <div className="deco-resize-handle deco-resize-tl" onMouseDown={(e) => { e.stopPropagation(); onResizeStart(e, deco.uid, 'tl'); }} />
      <div className="deco-resize-handle deco-resize-bl" onMouseDown={(e) => { e.stopPropagation(); onResizeStart(e, deco.uid, 'bl'); }} />
      <div className="deco-resize-handle deco-resize-br" onMouseDown={(e) => { e.stopPropagation(); onResizeStart(e, deco.uid, 'br'); }} />
    </div>
  );
}

function DecorationLayer({ decorations, spreadIndex, side, selectedSticker, onPlace, onDragStart, onDelete, onResizeStart, editingNote, onStartEditNote, onUpdateNote }) {
  const filtered = decorations.filter(d => d.spreadIndex === spreadIndex && d.side === side);

  const handleClick = (e) => {
    if (!selectedSticker) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    onPlace(spreadIndex, side, x, y);
  };

  return (
    <div
      className={`decoration-layer${selectedSticker ? ' placing' : ''}`}
      onClick={handleClick}
    >
      {filtered.map(d => (
        <PlacedDecoration
          key={d.uid}
          deco={d}
          onDragStart={onDragStart}
          onDelete={onDelete}
          onResizeStart={onResizeStart}
          editingNote={editingNote}
          onStartEditNote={onStartEditNote}
          onUpdateNote={onUpdateNote}
        />
      ))}
    </div>
  );
}

function StickerToolbar({ activePage, setActivePage, selectedSticker, onSelectSticker, toolbarOpen, setToolbarOpen }) {
  const fileInputRef = useRef(null);
  const start = activePage * STICKERS_PER_PAGE;
  const items = STICKERS.slice(start, start + STICKERS_PER_PAGE);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 200;
        let w = img.width, h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) { h = Math.round(h * maxDim / w); w = maxDim; }
          else { w = Math.round(w * maxDim / h); h = maxDim; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        onSelectSticker({ type: 'photo', src: canvas.toDataURL('image/jpeg', 0.8) });
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const isNoteMode = selectedSticker?.type === 'note';
  const isPhotoMode = selectedSticker?.type === 'photo';

  return (
    <div className="sticker-toolbar-wrapper">
      {!toolbarOpen ? (
        <button
          className="sticker-toolbar-toggle collapsed"
          onClick={() => setToolbarOpen(true)}
          aria-label="Expand sticker toolbar"
        >
          {'\u2702'} Tools
        </button>
      ) : (
        <div className="sticker-toolbar">
          <div className="toolbar-tools">
            <button
              className={`toolbar-tool-btn${isPhotoMode ? ' active' : ''}`}
              onClick={() => fileInputRef.current?.click()}
              title="Upload a photo"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                <circle cx="12" cy="13" r="4"/>
              </svg>
              Photo
            </button>
            <button
              className={`toolbar-tool-btn${isNoteMode ? ' active' : ''}`}
              onClick={() => onSelectSticker(isNoteMode ? null : { type: 'note' })}
              title="Add a note"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              Note
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
          </div>

          <div className="toolbar-divider" />

          <div className="sticker-pack-tabs">
            {PAGE_LABELS.map((label, i) => (
              <button
                key={i}
                className={`sticker-pack-tab${activePage === i ? ' active' : ''}`}
                onClick={() => setActivePage(i)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="sticker-grid">
            {items.map(item => {
              const isSelected = selectedSticker && selectedSticker.itemId === item.id;
              return (
                <button
                  key={item.id}
                  className={`sticker-grid-item${isSelected ? ' selected' : ''}`}
                  onClick={() => {
                    if (isSelected) {
                      onSelectSticker(null);
                    } else {
                      onSelectSticker({ type: 'sticker', itemId: item.id });
                    }
                  }}
                  title={item.id}
                >
                  <img src={item.src} alt="" className="sticker-img-preview" draggable={false} />
                </button>
              );
            })}
          </div>

          <button
            className="sticker-toolbar-close"
            onClick={() => setToolbarOpen(false)}
            aria-label="Collapse sticker toolbar"
          >
            {'\u00D7'}
          </button>
        </div>
      )}
    </div>
  );
}

function PageContent({ item, side, pageIndex }) {
  if (!item) {
    return (
      <div className="planner-empty">
        <div className="planner-empty-icon"></div>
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

function PlannerPage() {
  const [items, setItems] = useState([]);
  const [currentSpread, setCurrentSpread] = useState(0);
  const [flipClass, setFlipClass] = useState(false);
  const [noTransition, setNoTransition] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [coverOpen, setCoverOpen] = useState(false);

  const [decorations, setDecorations] = useState([]);
  const [selectedSticker, setSelectedSticker] = useState(null);
  const [activePage, setActivePage] = useState(0);
  const [toolbarOpen, setToolbarOpen] = useState(true);
  const [draggingDeco, setDraggingDeco] = useState(null);
  const [resizingDeco, setResizingDeco] = useState(null);
  const [editingNote, setEditingNote] = useState(null);
  const [screenshotMode, setScreenshotMode] = useState(false);

  const mainRef = useRef(null);
  const dragOffset = useRef({ x: 0, y: 0 });
  const dragPageRef = useRef(null);
  const resizeStart = useRef({ mouseX: 0, mouseY: 0, initialScale: 1, corner: 'br' });

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('boardwalk_planner_outfits') || '[]');
      setItems(stored);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('boardwalk_planner_decorations') || '[]');
      setDecorations(stored);
    } catch {}
  }, []);

  const persistDecorations = useCallback((decos) => {
    const toSave = decos.map(({ fresh, ...rest }) => rest);
    localStorage.setItem('boardwalk_planner_decorations', JSON.stringify(toSave));
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') { setSelectedSticker(null); setEditingNote(null); setScreenshotMode(false); }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('screenshot-mode', screenshotMode);
    return () => document.body.classList.remove('screenshot-mode');
  }, [screenshotMode]);

  useEffect(() => {
    if (!draggingDeco) return;

    const onMove = (e) => {
      const pageEl = dragPageRef.current;
      if (!pageEl) return;
      const rect = pageEl.getBoundingClientRect();
      const x = Math.max(0, Math.min(100, ((e.clientX - dragOffset.current.x - rect.left) / rect.width) * 100));
      const y = Math.max(0, Math.min(100, ((e.clientY - dragOffset.current.y - rect.top) / rect.height) * 100));

      setDecorations(prev => {
        const next = prev.map(d => d.uid === draggingDeco ? { ...d, x, y } : d);
        return next;
      });
    };

    const onUp = () => {
      setDraggingDeco(null);
      dragPageRef.current = null;
      setDecorations(prev => {
        persistDecorations(prev);
        return prev;
      });
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [draggingDeco, persistDecorations]);

  useEffect(() => {
    if (!resizingDeco) return;

    const onMove = (e) => {
      const dx = e.clientX - resizeStart.current.mouseX;
      const dy = e.clientY - resizeStart.current.mouseY;
      const c = resizeStart.current.corner;
      const sx = (c === 'tl' || c === 'bl') ? -1 : 1;
      const sy = (c === 'tl' || c === 'tr') ? -1 : 1;
      const delta = (sx * dx + sy * dy) / 2;
      const newScale = Math.min(4, Math.max(0.3, resizeStart.current.initialScale + delta / 100));
      setDecorations(prev => prev.map(d => d.uid === resizingDeco ? { ...d, scale: newScale } : d));
    };

    const onUp = () => {
      setResizingDeco(null);
      setDecorations(prev => {
        persistDecorations(prev);
        return prev;
      });
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [resizingDeco, persistDecorations]);

  const totalSpreads = Math.max(1, Math.ceil(items.length / 2));

  const handleNext = () => {
    if (!coverOpen) {
      play('pageFlip');
      setCoverOpen(true);
      return;
    }
    if (currentSpread >= totalSpreads - 1 || isAnimating) return;
    setSelectedSticker(null);
    setDraggingDeco(null);
    setIsAnimating(true);
    setFlipClass(true);
    play('pageFlip');
    setTimeout(() => {
      setNoTransition(true);
      setFlipClass(false);
      setCurrentSpread(s => s + 1);
      requestAnimationFrame(() => {
        setNoTransition(false);
        setIsAnimating(false);
      });
    }, 800);
  };

  const handlePrev = () => {
    if (coverOpen && currentSpread === 0) {
      play('pageFlip');
      setCoverOpen(false);
      return;
    }
    if (currentSpread <= 0 || isAnimating) return;
    setSelectedSticker(null);
    setDraggingDeco(null);
    setIsAnimating(true);
    play('pageFlip');
    setNoTransition(true);
    setCurrentSpread(s => s - 1);
    setFlipClass(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setNoTransition(false);
        setFlipClass(false);
        setTimeout(() => {
          setIsAnimating(false);
        }, 800);
      });
    });
  };

  const handlePlace = (spreadIndex, side, x, y) => {
    if (!selectedSticker) return;
    const toolType = selectedSticker.type || 'sticker';
    const rotation = toolType === 'note' ? 0 : Math.round((Math.random() - 0.5) * 16);
    const newDeco = {
      uid: uid(),
      type: toolType,
      spreadIndex,
      side,
      x,
      y,
      rotation,
      scale: 1,
      fresh: true,
    };
    if (toolType === 'sticker') {
      newDeco.itemId = selectedSticker.itemId;
    } else if (toolType === 'photo') {
      newDeco.src = selectedSticker.src;
    } else if (toolType === 'note') {
      newDeco.text = '';
    }
    setDecorations(prev => {
      const next = [...prev, newDeco];
      persistDecorations(next);
      return next;
    });
    play('pop');
    setSelectedSticker(null);
    if (toolType === 'note') {
      setEditingNote(newDeco.uid);
    }
    setTimeout(() => {
      setDecorations(prev => prev.map(d => d.uid === newDeco.uid ? { ...d, fresh: false } : d));
    }, 450);
  };

  const handleUpdateNote = (decoUid, text) => {
    setDecorations(prev => {
      const next = prev.map(d => d.uid === decoUid ? { ...d, text } : d);
      persistDecorations(next);
      return next;
    });
    setEditingNote(null);
  };

  const handleDragStart = (e, decoUid) => {
    e.preventDefault();
    setEditingNote(null);
    const decoEl = e.currentTarget;
    const layerEl = decoEl.closest('.decoration-layer');
    if (!layerEl) return;
    const rect = layerEl.getBoundingClientRect();
    const deco = decorations.find(d => d.uid === decoUid);
    if (!deco) return;
    const decoXpx = (deco.x / 100) * rect.width;
    const decoYpx = (deco.y / 100) * rect.height;
    dragOffset.current = {
      x: (e.clientX - rect.left) - decoXpx,
      y: (e.clientY - rect.top) - decoYpx,
    };
    dragPageRef.current = layerEl;
    setDraggingDeco(decoUid);
  };

  const handleResizeStart = (e, decoUid, corner) => {
    e.preventDefault();
    const deco = decorations.find(d => d.uid === decoUid);
    if (!deco) return;
    resizeStart.current = { mouseX: e.clientX, mouseY: e.clientY, initialScale: deco.scale, corner };
    setResizingDeco(decoUid);
  };

  const handleDelete = (decoUid) => {
    setDecorations(prev => {
      const next = prev.filter(d => d.uid !== decoUid);
      persistDecorations(next);
      return next;
    });
  };

  const leftItem = items[currentSpread * 2] || null;
  const rightItem = items[currentSpread * 2 + 1] || null;
  const nextLeftItem = items[(currentSpread + 1) * 2] || null;
  const nextRightItem = items[(currentSpread + 1) * 2 + 1] || null;

  const decoLayerProps = {
    decorations,
    selectedSticker,
    onPlace: handlePlace,
    onDragStart: handleDragStart,
    onDelete: handleDelete,
    onResizeStart: handleResizeStart,
    editingNote,
    onStartEditNote: setEditingNote,
    onUpdateNote: handleUpdateNote,
  };

  const takeScreenshot = useCallback(() => {
    setScreenshotMode(true);
    // Wait for the enlarged layout to render, then capture
    setTimeout(async () => {
      try {
        const el = mainRef.current;
        if (!el) return;
        const canvas = await html2canvas(el, {
          backgroundColor: '#2a2420',
          useCORS: true,
          scale: 2,
        });
        const link = document.createElement('a');
        link.download = `boardwalk-planner-${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      } catch (err) {
        console.error('Screenshot failed:', err);
      }
    }, 600);
  }, []);

  return (
    <main
      ref={mainRef}
      style={{
        backgroundImage: screenshotMode ? 'none' : `url(${cork})`,
        backgroundColor: screenshotMode ? '#2a2420' : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        height: screenshotMode ? '100vh' : 'calc(100vh - 36px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT,
        position: 'relative',
        cursor: screenshotMode ? 'pointer' : undefined,
        animation: 'page-fade-in 0.5s ease-out',
      }}
      onClick={screenshotMode ? () => setScreenshotMode(false) : undefined}
    >
      {coverOpen && !screenshotMode && (
        <StickerToolbar
          activePage={activePage}
          setActivePage={setActivePage}
          selectedSticker={selectedSticker}
          onSelectSticker={setSelectedSticker}
          toolbarOpen={toolbarOpen}
          setToolbarOpen={setToolbarOpen}
        />
      )}

      <div className={`book-wrapper${!coverOpen ? ' closed' : ''}${screenshotMode ? ' screenshot-spread' : ''}`} style={{ animation: 'page-slide-up 0.5s ease-out' }}>
        {!screenshotMode && <div className="book-cover" />}

        {!screenshotMode && (
          <div className={`book-cover-page${coverOpen ? ' flipped' : ''}`}
               onClick={() => !coverOpen && setCoverOpen(true)}>
            <div className="book-cover-front">
              <img src={plannerCover} alt="My Planner" className="book-cover-img" />
            </div>
            <div className="book-cover-back" />
          </div>
        )}

        <div className="book-inner">
          <div className="book-page book-page-left">
            <PageContent item={leftItem} side="left" pageIndex={currentSpread} />
            <DecorationLayer {...decoLayerProps} spreadIndex={currentSpread} side="left" />
          </div>

          <div className="book-pages-container">
            <div className={`flip-page${flipClass ? ' flipped' : ''}${noTransition ? ' no-transition' : ''}`}>
              <div className="flip-page-front book-page book-page-right">
                <PageContent item={rightItem} side="right" pageIndex={currentSpread} />
                <DecorationLayer {...decoLayerProps} spreadIndex={currentSpread} side="right" />
              </div>
              <div className="flip-page-back book-page book-page-left">
                <PageContent item={nextLeftItem} side="left" pageIndex={currentSpread + 1} />
                <DecorationLayer {...decoLayerProps} spreadIndex={currentSpread + 1} side="left" />
              </div>
            </div>

            <div className="book-page book-page-right" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}>
              <PageContent item={nextRightItem} side="right" pageIndex={currentSpread + 1} />
              <DecorationLayer {...decoLayerProps} spreadIndex={currentSpread + 1} side="right" />
            </div>
          </div>
        </div>

        {!screenshotMode && (
          <button
            className="planner-nav-btn planner-nav-prev"
            onClick={handlePrev}
            disabled={!coverOpen}
            aria-label="Previous page"
          >
            {'\u2039'}
          </button>
        )}
        {!screenshotMode && (
          <button
            className="planner-nav-btn planner-nav-next"
            onClick={handleNext}
            disabled={coverOpen && currentSpread >= totalSpreads - 1}
            aria-label="Next page"
          >
            {'\u203A'}
          </button>
        )}

        {coverOpen && !screenshotMode && (
          <button
            className="planner-screenshot-btn"
            onClick={(e) => { e.stopPropagation(); takeScreenshot(); }}
            aria-label="Screenshot mode"
            title="Screenshot mode"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
              <circle cx="12" cy="13" r="4"/>
            </svg>
          </button>
        )}

      </div>

      {!screenshotMode && (
        <div style={{
          marginTop: '16px',
          fontSize: '0.8rem',
          color: '#8B7355',
          fontFamily: FONT,
          fontWeight: 500,
        }}>
          {!coverOpen
            ? 'Cover'
            : items.length > 0
              ? `Page ${currentSpread + 1} of ${totalSpreads}`
              : 'Your planner is empty'}
        </div>
      )}

      <div style={{
        position: 'absolute',
        bottom: '16px',
        right: '24px',
        fontFamily: FONT,
        fontSize: '0.75rem',
        fontWeight: 500,
        color: screenshotMode ? 'rgba(255, 255, 255, 0.45)' : 'rgba(139, 115, 85, 0.5)',
        pointerEvents: 'none',
        letterSpacing: '0.02em',
      }}>
        Made with Boardwalk
      </div>
    </main>
  );
}

export default PlannerPage;
