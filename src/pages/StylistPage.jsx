import { useState, useRef, useEffect, useCallback } from 'react';
import { boardwalk, windowsXp, boba as bobaImg } from '../images';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:9090';
const FONT = "'Proxima Nova', system-ui, -apple-system, 'Segoe UI', sans-serif";

const MIN_W = 340;
const MIN_H = 250;
const DEFAULT_W = 620;
const DEFAULT_H = 560;

const INITIAL_MESSAGE = {
  role: 'assistant',
  content: "Hi there! I'm Boba, your personal stylist! I'm here to help you discover your perfect style. Whether you need outfit ideas, wardrobe advice, or want to find pieces that match your vibe, I've got you covered! What can I help you with today?",
  timestamp: new Date(),
  products: [],
};

function formatTime(date) {
  return new Date(date).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function stripMarkdown(text) {
  return text
    .replace(/#{1,6}\s+/g, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/_(.+?)_/g, '$1')
    .replace(/`(.+?)`/g, '$1')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/\[(.+?)\]\(.+?\)/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function PinBtn({ product, label }) {
  const [pinned, setPinned] = useState(false);
  const [animating, setAnimating] = useState(false);

  const handlePin = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (pinned) return;
    setAnimating(true);
    setTimeout(() => {
      setAnimating(false);
      setPinned(true);
      try {
        const existing = JSON.parse(localStorage.getItem('boardwalk_planner_outfits') || '[]');
        const item = {
          id: Date.now().toString(),
          label,
          title: product.title,
          thumbnail: product.thumbnail,
          price: product.price,
          link: product.link,
          timestamp: new Date().toISOString(),
        };
        const updated = [item, ...existing].slice(0, 30);
        localStorage.setItem('boardwalk_planner_outfits', JSON.stringify(updated));
      } catch { /* ignore */ }
    }, 600);
  };

  return (
    <button
      onClick={handlePin}
      style={{
        position: 'absolute', top: 4, right: 4,
        width: '22px', height: '22px', borderRadius: '50%',
        border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: pinned ? '#E8F5E9' : 'rgba(255,255,255,0.9)',
        cursor: pinned ? 'default' : 'pointer',
        fontSize: '12px', lineHeight: 1,
        boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
        transition: 'background 0.2s',
      }}
      title={pinned ? 'Saved to Planner' : 'Pin to Planner'}
    >
      <span className={animating ? 'pin-push' : ''} style={{ display: 'inline-block' }}>
        {pinned ? '\u2714' : '\uD83D\uDCCC'}
      </span>
    </button>
  );
}

function ProductCards({ products, label }) {
  if (!products || products.length === 0) return null;
  const capped = products.slice(0, 3);
  return (
    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px', marginLeft: '40px' }}>
      {capped.map((p, i) => (
        <div key={i} style={{ position: 'relative', width: '110px' }}>
          <a
            href={p.link || '#'}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'block', borderRadius: '6px', overflow: 'hidden',
              border: '1px solid #e0e0e0', textDecoration: 'none',
              color: 'inherit', fontSize: '0.7rem', background: '#fff',
            }}
          >
            {p.thumbnail && (
              <img src={p.thumbnail} alt={p.title} style={{ width: '100%', height: '90px', objectFit: 'cover' }} />
            )}
            <div style={{ padding: '4px 6px' }}>
              <div style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</div>
              {p.price > 0 && <div style={{ color: '#555' }}>${p.price.toFixed(2)}</div>}
            </div>
          </a>
          <PinBtn product={p} label={label} />
        </div>
      ))}
    </div>
  );
}

// Resize handle component
const HANDLE_SIZE = 8;
const HANDLES = [
  { key: 'n',  cursor: 'ns-resize',   style: { top: -3, left: HANDLE_SIZE, right: HANDLE_SIZE, height: HANDLE_SIZE } },
  { key: 's',  cursor: 'ns-resize',   style: { bottom: -3, left: HANDLE_SIZE, right: HANDLE_SIZE, height: HANDLE_SIZE } },
  { key: 'w',  cursor: 'ew-resize',   style: { left: -3, top: HANDLE_SIZE, bottom: HANDLE_SIZE, width: HANDLE_SIZE } },
  { key: 'e',  cursor: 'ew-resize',   style: { right: -3, top: HANDLE_SIZE, bottom: HANDLE_SIZE, width: HANDLE_SIZE } },
  { key: 'nw', cursor: 'nwse-resize', style: { top: -3, left: -3, width: HANDLE_SIZE * 2, height: HANDLE_SIZE * 2 } },
  { key: 'ne', cursor: 'nesw-resize', style: { top: -3, right: -3, width: HANDLE_SIZE * 2, height: HANDLE_SIZE * 2 } },
  { key: 'sw', cursor: 'nesw-resize', style: { bottom: -3, left: -3, width: HANDLE_SIZE * 2, height: HANDLE_SIZE * 2 } },
  { key: 'se', cursor: 'nwse-resize', style: { bottom: -3, right: -3, width: HANDLE_SIZE * 2, height: HANDLE_SIZE * 2 } },
];

const STORAGE_CURRENT = 'boardwalk_chat_current';
const STORAGE_HISTORY = 'boardwalk_chat_history';

function loadCurrent() {
  try {
    const raw = localStorage.getItem(STORAGE_CURRENT);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 1) return parsed;
    }
  } catch { /* ignore */ }
  return null;
}

function saveCurrent(msgs) {
  try { localStorage.setItem(STORAGE_CURRENT, JSON.stringify(msgs)); } catch { /* ignore */ }
}

function loadHistory() {
  try { return JSON.parse(localStorage.getItem(STORAGE_HISTORY) || '[]'); } catch { return []; }
}

function saveToHistory(msgs) {
  if (msgs.length <= 1) return; // don't save empty chats
  const firstUserMsg = msgs.find(m => m.role === 'user');
  const title = firstUserMsg ? firstUserMsg.content.slice(0, 60) : 'Chat';
  const history = loadHistory();
  const session = { id: Date.now().toString(), title, messages: msgs, timestamp: new Date().toISOString() };
  const updated = [session, ...history].slice(0, 20);
  try { localStorage.setItem(STORAGE_HISTORY, JSON.stringify(updated)); } catch { /* ignore */ }
}

function StylistPage() {
  const [messages, setMessages] = useState(() => loadCurrent() || [INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [showFileMenu, setShowFileMenu] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState([]);

  // Position & size
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState({ w: DEFAULT_W, h: DEFAULT_H });

  // Dragging
  const [dragging, setDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const windowRef = useRef(null);

  // Resizing
  const [resizing, setResizing] = useState(null); // which handle key
  const resizeStart = useRef({ mouseX: 0, mouseY: 0, x: 0, y: 0, w: 0, h: 0 });

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Center on mount
  useEffect(() => {
    const x = Math.max(0, (window.innerWidth - DEFAULT_W) / 2);
    setPos({ x, y: 60 });
  }, []);

  // Persist messages to localStorage on change
  useEffect(() => { saveCurrent(messages); }, [messages]);

  // Close file menu on outside click
  useEffect(() => {
    if (!showFileMenu) return;
    const close = () => setShowFileMenu(false);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [showFileMenu]);

  const handleNewChat = () => {
    saveToHistory(messages);
    setMessages([INITIAL_MESSAGE]);
    setShowFileMenu(false);
    setShowHistory(false);
  };

  const handleOpenHistory = () => {
    setHistory(loadHistory());
    setShowHistory(true);
    setShowFileMenu(false);
  };

  const handleLoadSession = (session) => {
    saveToHistory(messages);
    setMessages(session.messages);
    setShowHistory(false);
  };

  const handleDeleteSession = (id) => {
    const updated = loadHistory().filter(s => s.id !== id);
    try { localStorage.setItem(STORAGE_HISTORY, JSON.stringify(updated)); } catch { /* ignore */ }
    setHistory(updated);
  };

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(scrollToBottom, [messages]);
  useEffect(() => { inputRef.current?.focus(); }, [minimized]);

  // ── Drag handlers ──
  const onTitleMouseDown = (e) => {
    if (maximized) return;
    const rect = windowRef.current.getBoundingClientRect();
    dragOffset.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    setDragging(true);
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e) => setPos({ x: e.clientX - dragOffset.current.x, y: e.clientY - dragOffset.current.y });
    const onUp = () => setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, [dragging]);

  // ── Resize handlers ──
  const onResizeMouseDown = (handleKey) => (e) => {
    if (maximized) return;
    e.stopPropagation();
    resizeStart.current = { mouseX: e.clientX, mouseY: e.clientY, x: pos.x, y: pos.y, w: size.w, h: size.h };
    setResizing(handleKey);
  };

  useEffect(() => {
    if (!resizing) return;
    const onMove = (e) => {
      const { mouseX, mouseY, x, y, w, h } = resizeStart.current;
      const dx = e.clientX - mouseX;
      const dy = e.clientY - mouseY;
      let newX = x, newY = y, newW = w, newH = h;

      if (resizing.includes('e')) newW = Math.max(MIN_W, w + dx);
      if (resizing.includes('s')) newH = Math.max(MIN_H, h + dy);
      if (resizing.includes('w')) {
        newW = Math.max(MIN_W, w - dx);
        if (newW > MIN_W) newX = x + dx;
      }
      if (resizing.includes('n')) {
        newH = Math.max(MIN_H, h - dy);
        if (newH > MIN_H) newY = y + dy;
      }

      setSize({ w: newW, h: newH });
      setPos({ x: newX, y: newY });
    };
    const onUp = () => setResizing(null);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, [resizing]);

  // ── Send message ──
  const handleSend = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMsg = { role: 'user', content: trimmed, timestamp: new Date(), products: [] };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('prompt', trimmed);
      formData.append('messages', JSON.stringify(updated.map(({ role, content }) => ({ role, content }))));

      const res = await fetch(`${API_URL}/api/boba`, { method: 'POST', body: formData });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      const raw = data.response || data.message || "Hmm, I couldn't think of a response!";
      const products = data.products || [];
      setMessages(prev => [...prev, {
        role: 'assistant', content: stripMarkdown(raw), timestamp: new Date(), products,
      }]);

      // Save suggestion to localStorage if products were returned
      if (products.length > 0) {
        try {
          const existing = JSON.parse(localStorage.getItem('boardwalk_suggestions') || '[]');
          const suggestion = {
            label: trimmed,
            products: products.slice(0, 6).map(p => ({
              title: p.title, thumbnail: p.thumbnail, price: p.price, link: p.link,
            })),
            timestamp: new Date().toISOString(),
          };
          const updated = [suggestion, ...existing].slice(0, 10);
          localStorage.setItem('boardwalk_suggestions', JSON.stringify(updated));
        } catch { /* ignore storage errors */ }
      }
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant', content: "Oops! I couldn't connect right now. Try again in a moment.", timestamp: new Date(), products: [],
      }]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  // ── Window style ──
  const windowStyle = maximized
    ? { position: 'fixed', top: 36, left: 0, right: 0, bottom: 0, zIndex: 10 }
    : { position: 'absolute', left: pos.x, top: pos.y, width: size.w, zIndex: 10 };

  const bodyHeight = maximized ? undefined : size.h - 60; // subtract title + menu height

  return (
    <main
      style={{
        backgroundImage: `url(${windowsXp})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        height: 'calc(100vh - 36px)',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: FONT,
      }}
    >
      {/* Boardwalk title */}
      <img
        src={boardwalk}
        alt="Boardwalk"
        style={{
          display: 'block', width: '700px', maxWidth: '85vw',
          margin: '0 auto', paddingTop: '0.5rem',
          pointerEvents: 'none', position: 'relative', zIndex: 1,
        }}
      />

      {/* XP Notepad Window */}
      <div
        ref={windowRef}
        style={{
          ...windowStyle,
          display: 'flex',
          flexDirection: 'column',
          userSelect: resizing ? 'none' : undefined,
        }}
      >
        {/* Resize handles (only when not maximized) */}
        {!maximized && !minimized && HANDLES.map(({ key, cursor, style }) => (
          <div
            key={key}
            onMouseDown={onResizeMouseDown(key)}
            style={{ position: 'absolute', ...style, cursor, zIndex: 20 }}
          />
        ))}

        {/* ── Title Bar ── */}
        <div
          onMouseDown={onTitleMouseDown}
          style={{
            background: 'linear-gradient(180deg, #0A246A 0%, #3A6EA5 8%, #4A86C8 40%, #3A6EA5 88%, #0A246A 100%)',
            padding: '3px 4px', display: 'flex', alignItems: 'center', gap: '4px',
            borderRadius: '8px 8px 0 0',
            cursor: maximized ? 'default' : 'grab', userSelect: 'none',
          }}
        >
          <div style={{
            width: '16px', height: '16px', background: '#fff', borderRadius: '2px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', flexShrink: 0,
          }}>📝</div>
          <span style={{ color: '#fff', fontSize: '12px', fontWeight: 700, flex: 1, fontFamily: 'Tahoma, sans-serif' }}>
            Boba&apos;s Style Studio - Notepad
          </span>
          <div style={{ display: 'flex', gap: '2px' }}>
            <button onClick={() => setMinimized(m => !m)} style={{
              width: '21px', height: '21px', border: 'none', borderRadius: '3px',
              background: 'linear-gradient(180deg, #3C8FD2 0%, #2A6EAF 100%)',
              color: '#fff', fontSize: '14px', lineHeight: '14px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              borderTop: '1px solid #fff', borderLeft: '1px solid #fff',
              borderRight: '1px solid #1a4a7a', borderBottom: '1px solid #1a4a7a',
            }}>_</button>
            <button onClick={() => { setMaximized(m => !m); setMinimized(false); }} style={{
              width: '21px', height: '21px', border: 'none', borderRadius: '3px',
              background: 'linear-gradient(180deg, #3C8FD2 0%, #2A6EAF 100%)',
              color: '#fff', fontSize: '11px', lineHeight: '11px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              borderTop: '1px solid #fff', borderLeft: '1px solid #fff',
              borderRight: '1px solid #1a4a7a', borderBottom: '1px solid #1a4a7a',
            }}>{maximized ? '❐' : '□'}</button>
            <button onClick={() => window.history.back()} style={{
              width: '21px', height: '21px', border: 'none', borderRadius: '3px',
              background: 'linear-gradient(180deg, #E08356 0%, #C0513C 100%)',
              color: '#fff', fontSize: '13px', lineHeight: '13px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              borderTop: '1px solid #fff', borderLeft: '1px solid #fff',
              borderRight: '1px solid #8a2010', borderBottom: '1px solid #8a2010',
            }}>✕</button>
          </div>
        </div>

        {/* ── Menu Bar ── */}
        {!minimized && (
          <div style={{
            background: '#ECE9D8', padding: '2px 6px', fontSize: '11px',
            fontFamily: 'Tahoma, sans-serif', color: '#000', display: 'flex', gap: '12px',
            borderLeft: '2px solid #fff', borderRight: '2px solid #808080',
            position: 'relative',
          }}>
            <span
              onClick={(e) => { e.stopPropagation(); setShowFileMenu(f => !f); }}
              style={{ cursor: 'pointer', padding: '1px 4px', background: showFileMenu ? '#316AC5' : 'transparent', color: showFileMenu ? '#fff' : '#000', borderRadius: '2px' }}
            ><u>F</u>ile</span>
            <span style={{ cursor: 'default' }}><u>E</u>dit</span>
            <span style={{ cursor: 'default' }}><u>S</u>earch</span>
            <span style={{ cursor: 'default' }}><u>H</u>elp</span>

            {/* File dropdown */}
            {showFileMenu && (
              <div style={{
                position: 'absolute', top: '100%', left: 0, zIndex: 30,
                background: '#fff', border: '1px solid #808080',
                boxShadow: '2px 2px 6px rgba(0,0,0,0.2)',
                minWidth: '160px', padding: '2px 0',
                fontFamily: 'Tahoma, sans-serif', fontSize: '11px',
              }}>
                <div
                  onClick={handleNewChat}
                  style={{ padding: '4px 20px', cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#316AC5'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  onMouseOver={e => e.currentTarget.style.color = '#fff'}
                  onMouseOut={e => e.currentTarget.style.color = '#000'}
                >
                  New Chat
                </div>
                <div
                  onClick={handleOpenHistory}
                  style={{ padding: '4px 20px', cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#316AC5'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  onMouseOver={e => e.currentTarget.style.color = '#fff'}
                  onMouseOut={e => e.currentTarget.style.color = '#000'}
                >
                  Chat History...
                </div>
                <div style={{ borderTop: '1px solid #ccc', margin: '2px 0' }} />
                <div
                  onClick={() => { setShowFileMenu(false); window.history.back(); }}
                  style={{ padding: '4px 20px', cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#316AC5'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  onMouseOver={e => e.currentTarget.style.color = '#fff'}
                  onMouseOut={e => e.currentTarget.style.color = '#000'}
                >
                  Exit
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Body ── */}
        {!minimized && (
          <div style={{
            flex: maximized ? 1 : undefined,
            height: maximized ? undefined : Math.max(MIN_H - 60, bodyHeight),
            display: 'flex', flexDirection: 'column', background: '#fff',
            borderLeft: '2px solid #fff', borderRight: '2px solid #808080',
            borderBottom: '2px solid #808080',
            boxShadow: '2px 2px 10px rgba(0,0,0,0.35), inset 1px 1px 0 #fff',
            position: 'relative',
          }}>
            {/* History panel */}
            {showHistory && (
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                background: '#fff', zIndex: 25, display: 'flex', flexDirection: 'column',
              }}>
                <div style={{
                  padding: '10px 14px', borderBottom: '1px solid #ddd',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  background: '#ECE9D8',
                }}>
                  <span style={{ fontWeight: 600, fontSize: '0.85rem', fontFamily: 'Tahoma, sans-serif' }}>Chat History</span>
                  <button
                    onClick={() => setShowHistory(false)}
                    style={{
                      width: '20px', height: '20px', borderRadius: '2px',
                      border: '1px solid #808080', background: '#ECE9D8',
                      cursor: 'pointer', fontSize: '12px', display: 'flex',
                      alignItems: 'center', justifyContent: 'center',
                    }}
                  >{'\u2715'}</button>
                </div>
                <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
                  {history.length === 0 ? (
                    <div style={{ padding: '24px', textAlign: 'center', color: '#999', fontSize: '0.8rem' }}>
                      No past conversations yet.
                    </div>
                  ) : (
                    history.map(session => (
                      <div
                        key={session.id}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '8px',
                          padding: '8px 10px', borderBottom: '1px solid #eee',
                          cursor: 'pointer', fontSize: '0.8rem',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = '#E8F0FE'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <div style={{ flex: 1 }} onClick={() => handleLoadSession(session)}>
                          <div style={{ fontWeight: 600, marginBottom: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {session.title}
                          </div>
                          <div style={{ fontSize: '0.7rem', color: '#888' }}>
                            {new Date(session.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                            {' \u00B7 '}
                            {session.messages.filter(m => m.role === 'user').length} messages
                          </div>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDeleteSession(session.id); }}
                          style={{
                            width: '20px', height: '20px', borderRadius: '2px',
                            border: 'none', background: 'transparent',
                            cursor: 'pointer', fontSize: '12px', color: '#aaa',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            flexShrink: 0,
                          }}
                          title="Delete"
                        >{'\u2715'}</button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Messages */}
            <div style={{
              flex: 1, overflowY: 'auto', padding: '12px 14px',
              display: 'flex', flexDirection: 'column', gap: '12px',
            }}>
              {messages.map((msg, i) => (
                <div key={i}>
                  {msg.role === 'assistant' ? (
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                      <img src={bobaImg} alt="Boba" style={{
                        width: '32px', height: '32px', borderRadius: '50%',
                        objectFit: 'cover', flexShrink: 0, marginTop: '2px',
                      }} />
                      <div>
                        <div style={{
                          background: '#F0F0F0', borderRadius: '4px 12px 12px 12px',
                          padding: '10px 14px', fontSize: '0.85rem', lineHeight: 1.5, color: '#222',
                          maxWidth: '420px',
                        }}>
                          {msg.content.split('\n').map((line, j, arr) => (
                            <span key={j}>{line}{j < arr.length - 1 && <br />}</span>
                          ))}
                        </div>
                        <ProductCards products={msg.products} label={messages[i - 1]?.content || 'Outfit'} />
                        <div style={{ fontSize: '0.65rem', color: '#999', marginTop: '3px' }}>
                          {formatTime(msg.timestamp)}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <div>
                        <div style={{
                          background: '#DCF8C6', borderRadius: '12px 4px 12px 12px',
                          padding: '10px 14px', fontSize: '0.85rem', lineHeight: 1.5, color: '#222',
                          maxWidth: '420px',
                        }}>
                          {msg.content}
                        </div>
                        <div style={{ fontSize: '0.65rem', color: '#999', marginTop: '3px', textAlign: 'right' }}>
                          {formatTime(msg.timestamp)}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                  <img src={bobaImg} alt="Boba" style={{
                    width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0,
                  }} />
                  <div style={{
                    background: '#F0F0F0', borderRadius: '4px 12px 12px 12px',
                    padding: '10px 18px', fontSize: '1.1rem', color: '#888',
                    display: 'flex', gap: '4px', alignItems: 'center',
                  }}>
                    <span className="typing-dot" style={{ animationDelay: '0ms' }}>.</span>
                    <span className="typing-dot" style={{ animationDelay: '200ms' }}>.</span>
                    <span className="typing-dot" style={{ animationDelay: '400ms' }}>.</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div style={{
              padding: '10px 12px', borderTop: '1px solid #ddd',
              display: 'flex', gap: '8px', alignItems: 'center', background: '#fafafa',
            }}>
              <input
                ref={inputRef}
                type="text"
                placeholder="Ask me anything about style..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
                style={{
                  flex: 1, padding: '10px 14px', border: '1px solid #ccc',
                  borderRadius: '20px', fontSize: '0.85rem', fontFamily: FONT, outline: 'none',
                }}
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  border: 'none', cursor: 'pointer',
                  background: loading || !input.trim() ? '#ccc' : '#4CAF50',
                  color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, transition: 'background 0.2s',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Bottom XP border */}
        {!minimized && (
          <div style={{ height: '3px', background: 'linear-gradient(180deg, #808080, #404040)', borderRadius: '0 0 4px 4px' }} />
        )}
      </div>
    </main>
  );
}

export default StylistPage;
