import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { useAuth } from '../context/AuthContext';
import { cork, plannerCover } from '../images';
import { play } from '../utils/sounds';
import { IconClose, IconScissors, IconChevronLeft, IconChevronRight } from '../utils/icons';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:9090';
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

function ItemPolaroid({ item, onBuildAround }) {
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
      {item.styledAround && (
        <div style={{
          marginTop: '2px',
          fontFamily: FONT,
          fontSize: '0.6rem',
          fontStyle: 'italic',
          color: '#4CAF50',
        }}>
          styled around {item.styledAround}
        </div>
      )}
      {onBuildAround && (
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onBuildAround(item); }}
          style={{
            marginTop: '8px',
            padding: '4px 12px',
            fontSize: '0.65rem',
            fontWeight: 600,
            fontFamily: FONT,
            borderRadius: '999px',
            border: '1px solid rgba(92, 64, 51, 0.3)',
            background: 'rgba(255, 248, 240, 0.9)',
            color: '#5C4033',
            cursor: 'pointer',
            transition: 'background 0.15s, border-color 0.15s',
          }}
        >
          Build around this
        </button>
      )}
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
        <IconClose size={10} />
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
          <><IconScissors size={12} /> Tools</>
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
            <IconClose size={10} />
          </button>
        </div>
      )}
    </div>
  );
}

function PageContent({ item, side, pageIndex, onBuildAround }) {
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
        <ItemPolaroid item={item} onBuildAround={onBuildAround} />
      </div>
    </div>
  );
}

function PlannerPage() {
  const navigate = useNavigate();
  const { token } = useAuth();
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

  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishTitle, setPublishTitle] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [publishResult, setPublishResult] = useState(null);

  const mainRef = useRef(null);
  const dragOffset = useRef({ x: 0, y: 0 });
  const dragPageRef = useRef(null);
  const resizeStart = useRef({ mouseX: 0, mouseY: 0, initialScale: 1, corner: 'br' });

  //load planner data: API is source of truth, localStorage is cache
  useEffect(() => {
    //load from cache immediately for fast render
    try {
      const cachedItems = JSON.parse(localStorage.getItem('boardwalk_planner_outfits') || '[]');
      if (cachedItems.length) setItems(cachedItems);
      const cachedDecos = JSON.parse(localStorage.getItem('boardwalk_planner_decorations') || '[]');
      if (cachedDecos.length) setDecorations(cachedDecos);
    } catch {}

    //then fetch from API and overwrite
    if (!token) return;
    fetch(`${API_URL}/api/planner`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.outfits) {
          setItems(data.outfits);
          localStorage.setItem('boardwalk_planner_outfits', JSON.stringify(data.outfits));
        }
        if (data.decorations) {
          setDecorations(data.decorations);
          localStorage.setItem('boardwalk_planner_decorations', JSON.stringify(data.decorations));
        }
      })
      .catch(() => {});
  }, [token]);

  const saveTimerRef = useRef(null);

  const persistDecorations = useCallback((decos) => {
    const toSave = decos.map(({ fresh, ...rest }) => rest);
    localStorage.setItem('boardwalk_planner_decorations', JSON.stringify(toSave));

    // Debounce API save to avoid spamming during drag/resize
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      if (!token) return;
      fetch(`${API_URL}/api/planner/decorations`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ decorations: toSave }),
      }).catch(() => {});
    }, 800);
  }, [token]);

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

  const handleBuildAround = useCallback((item) => {
    const trigger = {
      title: item.title,
      thumbnail: item.thumbnail,
      price: item.price,
      link: item.link,
      label: item.label,
    };
    localStorage.setItem('boardwalk_reverse_style_trigger', JSON.stringify(trigger));
    navigate('/stylist');
  }, [navigate]);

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

  const handlePublish = useCallback(async () => {
    if (!token || publishing) return;
    setPublishing(true);
    setPublishResult(null);
    try {
      // Hide modal during capture so it doesn't appear in the screenshot
      setShowPublishModal(false);
      await new Promise((r) => setTimeout(r, 100));

      const el = mainRef.current;
      let previewImage = '';
      if (el) {
        const bookEl = el.querySelector('.book-inner');
        const canvas = await html2canvas(bookEl || el, {
          backgroundColor: null,
          useCORS: true,
          scale: 0.5,
        });
        previewImage = canvas.toDataURL('image/jpeg', 0.6);
      }

      // Re-show modal
      setShowPublishModal(true);

      const spreadItems = [];
      const leftItem = items[currentSpread * 2];
      const rightItem = items[currentSpread * 2 + 1];
      if (leftItem) spreadItems.push({ ...leftItem, side: 'left' });
      if (rightItem) spreadItems.push({ ...rightItem, side: 'right' });

      const spreadDecos = decorations
        .filter((d) => d.spreadIndex === currentSpread && d.type !== 'photo')
        .map(({ fresh, uid, src, ...rest }) => rest);

      const res = await fetch(`${API_URL}/api/gallery`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: publishTitle || 'My Spread',
          spreadIndex: currentSpread,
          items: spreadItems,
          decorations: spreadDecos,
          previewImage,
        }),
      });

      if (!res.ok) throw new Error('Publish failed');
      setPublishResult('success');
      setTimeout(() => {
        setShowPublishModal(false);
        setPublishResult(null);
        setPublishTitle('');
      }, 1500);
    } catch (err) {
      console.error('Publish error:', err);
      setPublishResult('error');
    }
    setPublishing(false);
  }, [token, publishing, items, decorations, currentSpread, publishTitle]);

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
            <PageContent item={leftItem} side="left" pageIndex={currentSpread} onBuildAround={handleBuildAround} />
            <DecorationLayer {...decoLayerProps} spreadIndex={currentSpread} side="left" />
          </div>

          <div className="book-pages-container">
            <div className={`flip-page${flipClass ? ' flipped' : ''}${noTransition ? ' no-transition' : ''}`}>
              <div className="flip-page-front book-page book-page-right">
                <PageContent item={rightItem} side="right" pageIndex={currentSpread} onBuildAround={handleBuildAround} />
                <DecorationLayer {...decoLayerProps} spreadIndex={currentSpread} side="right" />
              </div>
              <div className="flip-page-back book-page book-page-left">
                <PageContent item={nextLeftItem} side="left" pageIndex={currentSpread + 1} onBuildAround={handleBuildAround} />
                <DecorationLayer {...decoLayerProps} spreadIndex={currentSpread + 1} side="left" />
              </div>
            </div>

            <div className="book-page book-page-right" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}>
              <PageContent item={nextRightItem} side="right" pageIndex={currentSpread + 1} onBuildAround={handleBuildAround} />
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
            <IconChevronLeft size={14} />
          </button>
        )}
        {!screenshotMode && (
          <button
            className="planner-nav-btn planner-nav-next"
            onClick={handleNext}
            disabled={coverOpen && currentSpread >= totalSpreads - 1}
            aria-label="Next page"
          >
            <IconChevronRight size={14} />
          </button>
        )}

        {coverOpen && !screenshotMode && (
          <div style={{ position: 'absolute', bottom: -42, right: 0, display: 'flex', gap: 6 }}>
            <button
              className="planner-screenshot-btn"
              onClick={(e) => { e.stopPropagation(); takeScreenshot(); }}
              aria-label="Screenshot mode"
              title="Screenshot mode"
              style={{ position: 'static' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                <circle cx="12" cy="13" r="4"/>
              </svg>
            </button>
            <button
              className="planner-screenshot-btn"
              onClick={(e) => { e.stopPropagation(); setShowPublishModal(true); }}
              aria-label="Publish to Gallery"
              title="Publish to Gallery"
              style={{ position: 'static' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
                <polyline points="16 6 12 2 8 6"/>
                <line x1="12" y1="2" x2="12" y2="15"/>
              </svg>
            </button>
          </div>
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

      {/* Publish to Gallery Modal */}
      {showPublishModal && (
        <div
          onClick={() => { if (!publishing) { setShowPublishModal(false); setPublishResult(null); } }}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 100000,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ display: 'flex', flexDirection: 'column', width: 320 }}
          >
            {/* Title bar */}
            <div style={{
              background: 'linear-gradient(180deg, #0A246A 0%, #3A6EA5 8%, #4A86C8 40%, #3A6EA5 88%, #0A246A 100%)',
              padding: '4px 6px', borderRadius: '8px 8px 0 0',
              display: 'flex', alignItems: 'center',
            }}>
              <span style={{ color: '#fff', fontSize: 12, fontWeight: 700, fontFamily: 'Tahoma, sans-serif', flex: 1 }}>
                Publish to Gallery
              </span>
              <button
                onClick={() => { if (!publishing) { setShowPublishModal(false); setPublishResult(null); } }}
                style={{
                  width: 18, height: 18, borderRadius: 2,
                  background: 'linear-gradient(180deg, #E08356 0%, #C0513C 100%)',
                  border: 'none', color: '#fff', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12,
                }}
              >
                <IconClose size={9} />
              </button>
            </div>
            {/* Body */}
            <div style={{
              background: '#ECE9D8', padding: '20px 24px',
              borderLeft: '2px solid #fff', borderRight: '2px solid #808080',
              borderBottom: '2px solid #808080',
            }}>
              {publishResult === 'success' ? (
                <div style={{ textAlign: 'center', padding: '12px 0' }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#4CAF50', marginBottom: 6 }}>Published!</div>
                  <div style={{ fontSize: 12, color: '#666' }}>Your spread is now in the gallery.</div>
                </div>
              ) : (
                <>
                  <div style={{ fontSize: 12, color: '#333', marginBottom: 8, fontFamily: 'Tahoma, sans-serif', fontWeight: 600 }}>
                    Give your spread a title:
                  </div>
                  <input
                    type="text"
                    maxLength={60}
                    value={publishTitle}
                    onChange={(e) => setPublishTitle(e.target.value)}
                    placeholder="My Spread"
                    style={{
                      width: '100%', padding: '8px 10px', fontSize: 13,
                      border: '1.5px solid #7F9DB9', background: '#fff',
                      fontFamily: FONT, boxSizing: 'border-box',
                      marginBottom: 12, outline: 'none',
                    }}
                  />
                  {publishResult === 'error' && (
                    <div style={{ fontSize: 11, color: '#c0513c', marginBottom: 8 }}>
                      Something went wrong. Please try again.
                    </div>
                  )}
                  <div style={{ fontSize: 11, color: '#888', marginBottom: 14, lineHeight: 1.5 }}>
                    This will capture a preview of your current spread and publish it to the public gallery. One post per account — re-publishing replaces your old post.
                  </div>
                  <button
                    onClick={handlePublish}
                    disabled={publishing}
                    style={{
                      width: '100%', padding: '9px 0', fontSize: 12, fontWeight: 600,
                      fontFamily: 'Tahoma, sans-serif',
                      background: publishing ? '#bbb' : '#316AC5',
                      color: '#fff', border: '1px solid #003C74',
                      borderRadius: 3, cursor: publishing ? 'default' : 'pointer',
                      boxShadow: '1px 1px 0 #fff inset',
                    }}
                  >
                    {publishing ? 'Publishing...' : 'Publish'}
                  </button>
                </>
              )}
            </div>
            {/* Bottom chrome */}
            <div style={{ height: 3, background: 'linear-gradient(180deg, #808080, #404040)', borderRadius: '0 0 4px 4px' }} />
          </div>
        </div>
      )}
    </main>
  );
}

export default PlannerPage;
