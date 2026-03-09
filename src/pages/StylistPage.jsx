import React, { useState, useRef, useEffect, useCallback } from 'react';
import { boardwalk, windowsXp, boba as bobaImg, heartSticker } from '../images';
import { useAuth } from '../context/AuthContext';
import { play } from '../utils/sounds';
import { IconClose, IconMinimize, IconMaximize, IconRestore, IconPin, IconNotepad, IconRetry, WeatherIcon } from '../utils/icons';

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
  quickReplies: ['Casual vibes', 'Date night', 'Under $100', 'Build around my piece'],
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
    .replace(/\[MEMORY:[^\]]*\]/g, '')
    .replace(/\[SUGGEST:[^\]]*\]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function renderBobaCups(count) {
  return '\uD83E\uDDCB'.repeat(Math.min(Math.max(count, 1), 3));
}

const URL_RE = /(https?:\/\/[^\s),;'"<>]+)/g;

function linkifyLine(line, keyPrefix) {
  const parts = line.split(URL_RE);
  if (parts.length === 1) return line;
  return parts.map((seg, k) => {
    if (URL_RE.lastIndex = 0, URL_RE.test(seg)) {
      let domain;
      try { domain = new URL(seg).hostname.replace(/^www\./, ''); } catch { domain = seg; }
      return (
        <a key={`${keyPrefix}-l${k}`} href={seg} target="_blank" rel="noopener noreferrer"
          style={{ color: '#316AC5', wordBreak: 'break-all' }}>{domain}</a>
      );
    }
    return seg;
  });
}

function renderMessageContent(text) {
  const parts = text.split(/(\[BOBA:[1-3]\])/g);
  return parts.map((part, i) => {
    const bobaMatch = part.match(/^\[BOBA:([1-3])\]$/);
    if (bobaMatch) {
      const count = parseInt(bobaMatch[1], 10);
      return (
        <span key={i} title={`${count}/3 boba cups`} style={{ fontSize: '1rem', letterSpacing: '1px' }}>
          {renderBobaCups(count)}
        </span>
      );
    }
    return part.split('\n').map((line, j, arr) => (
      <span key={`${i}-${j}`}>{linkifyLine(line, `${i}-${j}`)}{j < arr.length - 1 && <br />}</span>
    ));
  });
}

function PinBtn({ product, label }) {
  const { token } = useAuth();
  const [pinned, setPinned] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [hearts, setHearts] = useState([]);
  const btnRef = useRef(null);

  const spawnHearts = () => {
    const newHearts = Array.from({ length: 5 }, (_, i) => ({
      id: Date.now() + i,
      driftX: `${Math.random() * 30 - 15}px`,
      driftMid: `${Math.random() * 24 - 12}px`,
      driftEnd: `${Math.random() * 36 - 18}px`,
      spin: `${Math.random() * 20 - 10}deg`,
      spinMid: `${Math.random() * 16 - 8}deg`,
      spinEnd: `${Math.random() * 24 - 12}deg`,
      duration: `${0.8 + Math.random() * 0.5}s`,
      delay: i * 80,
      left: `${-6 + Math.random() * 20}px`,
    }));
    setHearts(newHearts);
    setTimeout(() => setHearts([]), 1600);
  };

  const handlePin = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (pinned) return;
    setAnimating(true);
    spawnHearts();
    setTimeout(() => {
      setAnimating(false);
      setPinned(true);
      try {
        const item = {
          id: Date.now().toString(),
          label,
          title: product.title,
          thumbnail: product.thumbnail,
          price: product.price,
          link: product.link,
          timestamp: new Date().toISOString(),
        };
        // Update localStorage cache
        const existing = JSON.parse(localStorage.getItem('boardwalk_planner_outfits') || '[]');
        const updated = [item, ...existing].slice(0, 30);
        localStorage.setItem('boardwalk_planner_outfits', JSON.stringify(updated));
        // Save to API
        if (token) {
          fetch(`${API_URL}/api/planner/save`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ items: [item] }),
          }).catch(() => {});
        }
      } catch {}
    }, 600);
  };

  return (
    <div style={{ position: 'absolute', top: 4, right: 4 }}>
      {hearts.map((h) => (
        <img
          key={h.id}
          src={heartSticker}
          alt=""
          className="heart-float"
          style={{
            width: '28px',
            height: '28px',
            left: h.left,
            top: '-4px',
            animationDelay: `${h.delay}ms`,
            '--drift-x': h.driftX,
            '--drift-mid': h.driftMid,
            '--drift-end': h.driftEnd,
            '--spin': h.spin,
            '--spin-mid': h.spinMid,
            '--spin-end': h.spinEnd,
            '--duration': h.duration,
          }}
        />
      ))}
      <button
        ref={btnRef}
        onClick={handlePin}
        style={{
          position: 'relative',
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
        <span className={animating ? 'pin-push' : ''} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          {pinned
            ? <img src={heartSticker} alt="Saved" style={{ width: '16px', height: '16px', objectFit: 'contain' }} />
            : <IconPin size={12} />}
        </span>
      </button>
    </div>
  );
}

function ProductCards({ products, label, darkMode }) {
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
              border: `1px solid ${darkMode ? '#444' : '#e0e0e0'}`, textDecoration: 'none',
              color: darkMode ? '#e0e0e0' : 'inherit', fontSize: '0.7rem',
              background: darkMode ? '#2d2d2d' : '#fff',
            }}
          >
            {p.thumbnail && (
              <img src={p.thumbnail} alt={p.title} style={{ width: '100%', height: '90px', objectFit: 'cover' }} />
            )}
            <div style={{ padding: '4px 6px' }}>
              <div style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</div>
              {p.price > 0 && <div style={{ color: darkMode ? '#bbb' : '#555' }}>${p.price.toFixed(2)}</div>}
            </div>
          </a>
          <PinBtn product={p} label={label} />
        </div>
      ))}
    </div>
  );
}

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

const STORAGE_CITY = 'boardwalk_city';
const STORAGE_ROAST = 'boardwalk_roast_mode';

function BobaRain() {
  const [drops] = useState(() => Array.from({ length: 15 }, () => ({
    left: Math.random() * 90 + 2,
    size: 28 + Math.random() * 16,
    delay: Math.random() * 0.6,
    spin: Math.round((Math.random() - 0.5) * 40),
  })));
  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 30, pointerEvents: 'none', overflow: 'hidden',
    }}>
      {drops.map((d, i) => (
        <span key={i} style={{
          position: 'absolute', left: `${d.left}%`, top: '-32px',
          fontSize: `${d.size}px`,
          animation: `bf-${i} 2s ${d.delay}s linear forwards`,
        }}>{'\uD83E\uDDCB'}</span>
      ))}
      <style>{drops.map((d, i) =>
        `@keyframes bf-${i}{0%{transform:translateY(0) rotate(0deg);opacity:1}70%{opacity:1}100%{transform:translateY(800px) rotate(${d.spin}deg);opacity:0}}`
      ).join('')}</style>
    </div>
  );
}

function ChatWindow({ win, isActive, onUpdate, onClose, onNewChat, onActivate, token, city, weather, roastMode, darkMode, onToggleRoast, onToggleDarkMode, onLoadConversation }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingImages, setPendingImages] = useState([]);
  const [showFileMenu, setShowFileMenu] = useState(false);
  const [showEditMenu, setShowEditMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState([]);
  const [showHelp, setShowHelp] = useState(false);
  const [bobaRain, setBobaRain] = useState(false);

  const [dragging, setDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const windowRef = useRef(null);

  const [resizing, setResizing] = useState(null);
  const resizeStart = useRef({ mouseX: 0, mouseY: 0, x: 0, y: 0, w: 0, h: 0 });

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const styleFromImageInputRef = useRef(null);
  const searchInputRef = useRef(null);

  const [styleFromImageLoading, setStyleFromImageLoading] = useState(false);
  const [reverseStyleLoading, setReverseStyleLoading] = useState(false);
  const reverseStyleImageRef = useRef(null);
  const [inputModal, setInputModal] = useState(null);
  const [modalValue, setModalValue] = useState('');
  const modalInputRef = useRef(null);

  const messages = win.messages;
  const messagesRef = useRef(messages);
  messagesRef.current = messages;
  const setMessages = useCallback((updater) => {
    onUpdate(win.id, { messages: typeof updater === 'function' ? updater(messagesRef.current) : updater });
  }, [win.id, onUpdate]);

  const pos = win.pos;
  const size = win.size;
  const minimized = win.minimized;
  const maximized = win.maximized;

  const setPos = useCallback((p) => onUpdate(win.id, { pos: p }), [win.id, onUpdate]);
  const setSize = useCallback((s) => onUpdate(win.id, { size: s }), [win.id, onUpdate]);
  const setMinimized = useCallback((updater) => {
    const val = typeof updater === 'function' ? updater(win.minimized) : updater;
    onUpdate(win.id, { minimized: val });
  }, [win.id, win.minimized, onUpdate]);
  const setMaximized = useCallback((updater) => {
    const val = typeof updater === 'function' ? updater(win.maximized) : updater;
    onUpdate(win.id, { maximized: val });
  }, [win.id, win.maximized, onUpdate]);

  useEffect(() => {
    if (!showFileMenu && !showEditMenu) return;
    const close = () => { setShowFileMenu(false); setShowEditMenu(false); };
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [showFileMenu, showEditMenu]);

  const handleNewChat = () => {
    setShowFileMenu(false);
    setShowHistory(false);
    onNewChat();
  };

  const [historyLoading, setHistoryLoading] = useState(false);

  const handleOpenHistory = async () => {
    setShowFileMenu(false);
    setShowHistory(true);
    setHistoryLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/conversations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setHistory(data.conversations || []);
    } catch {
      setHistory([]);
    }
    setHistoryLoading(false);
  };

  const handleLoadSession = async (conv) => {
    setShowHistory(false);
    onLoadConversation(win.id, conv._id);
  };

  const handleDeleteSession = async (id) => {
    try {
      await fetch(`${API_URL}/api/conversations/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setHistory((prev) => prev.filter((c) => c._id !== id));
    } catch {}
  };

  const handleToggleSearch = () => {
    const next = !showSearch;
    setShowSearch(next);
    if (!next) setSearchQuery('');
    if (next) setTimeout(() => searchInputRef.current?.focus(), 50);
  };

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(scrollToBottom, [messages]);
  useEffect(() => { inputRef.current?.focus(); }, [minimized]);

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
  }, [dragging, setPos]);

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
  }, [resizing, setPos, setSize]);

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const allowed = files.filter(f => f.type.startsWith('image/')).slice(0, 5 - pendingImages.length);
    if (allowed.length === 0) return;

    const withPreviews = allowed.map(f => ({ file: f, preview: URL.createObjectURL(f) }));
    setPendingImages(prev => [...prev, ...withPreviews].slice(0, 5));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemoveImage = (index) => {
    setPendingImages(prev => {
      const removed = prev[index];
      if (removed) URL.revokeObjectURL(removed.preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleStyleFromImageSelect = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    if (styleFromImageInputRef.current) styleFromImageInputRef.current.value = '';

    const preview = URL.createObjectURL(file);
    const userMsg = {
      role: 'user',
      content: 'Style from this image',
      timestamp: new Date(),
      products: [],
      images: [preview],
    };
    setMessages(prev => [...prev, userMsg]);
    setStyleFromImageLoading(true);
    play('send');

    try {
      const formData = new FormData();
      formData.append('image', file);

      const res = await fetch(`${API_URL}/api/boba/style-from-image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      play('receive');
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        products: data.products || [],
        paletteData: {
          colors: data.colors,
          mood: data.mood,
          outfit: data.outfit,
          imagePreview: preview,
        },
      }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "Sorry, I couldn't extract a palette from that image. Try a different photo!",
        timestamp: new Date(),
        products: [],
        isError: true,
      }]);
    } finally {
      setStyleFromImageLoading(false);
    }
  }, [token, setMessages]);

  const handleSavePaletteLocal = useCallback(async (paletteData) => {
    try {
      await fetch(`${API_URL}/auth/preferences`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          savedPalette: { colors: paletteData.colors, mood: paletteData.mood },
        }),
      });
    } catch {}
  }, [token]);

  const handleReverseStyleSubmit = useCallback(async (inputType, value) => {
    setReverseStyleLoading(true);

    const userContent = inputType === 'image'
      ? `Build an outfit around this piece`
      : inputType === 'url'
        ? `Build an outfit around this: ${value}`
        : `Build an outfit around my ${value}`;

    const userMsg = {
      role: 'user',
      content: userContent,
      timestamp: new Date(),
      products: [],
      images: inputType === 'image' && value instanceof File ? [URL.createObjectURL(value)] : [],
    };
    setMessages(prev => [...prev, userMsg]);
    play('send');

    try {
      let fetchOpts;
      if (inputType === 'image' && value instanceof File) {
        const formData = new FormData();
        formData.append('image', value);
        fetchOpts = {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        };
      } else {
        const jsonBody = inputType === 'url' ? { productUrl: value } : { description: value };
        fetchOpts = {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(jsonBody),
        };
      }

      const res = await fetch(`${API_URL}/api/boba/reverse-style`, fetchOpts);

      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      play('receive');

      const raw = data.response || '';
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: stripMarkdown(raw),
        timestamp: new Date(),
        products: data.products || [],
        quickReplies: data.quickReplies || [],
        reverseStyleResult: { anchorItem: data.anchorItem },
      }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "Sorry, I couldn't build an outfit around that piece. Try a different photo or description!",
        timestamp: new Date(),
        products: [],
        isError: true,
      }]);
    } finally {
      setReverseStyleLoading(false);
    }
  }, [token, setMessages]);

  const handleReverseStyleImageSelect = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    if (reverseStyleImageRef.current) reverseStyleImageRef.current.value = '';
    handleReverseStyleSubmit('image', file);
  }, [handleReverseStyleSubmit]);

  // Check for planner reverse-style trigger on mount (first window only)
  useEffect(() => {
    try {
      const trigger = localStorage.getItem('boardwalk_reverse_style_trigger');
      if (trigger) {
        localStorage.removeItem('boardwalk_reverse_style_trigger');
        const item = JSON.parse(trigger);
        if (item && item.title) {
          handleReverseStyleSubmit('description', item.title);
        }
      }
    } catch {}
  }, [handleReverseStyleSubmit]);

  const sendMessage = useCallback(async (text, images = []) => {
    if ((!text && images.length === 0) || loading) return;

    const prompt = text || 'What do you think of this outfit?';
    const imagePreviews = images.map(img => img.preview);
    const userMsg = { role: 'user', content: prompt, timestamp: new Date(), products: [], images: imagePreviews };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput('');
    setLoading(true);
    play('send');

    const trimmedLower = prompt.trim().toLowerCase();

    if (trimmedLower === 'build around my piece') {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "Love it! Let's build an outfit around something you already own. How would you like to share your piece?",
        timestamp: new Date(),
        products: [],
        reverseStyleInput: true,
      }]);
      setLoading(false);
      return;
    }

    if (trimmedLower === 'boba' || trimmedLower === '\uD83E\uDDCB') {
      setBobaRain(true);
      setTimeout(() => setBobaRain(false), 3000);
      play('receive');
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "You summoned me! Here's some extra boba energy for the day!",
        timestamp: new Date(),
        products: [],
      }]);
      setLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('prompt', prompt);
      if (win.conversationId) formData.append('conversationId', win.conversationId);
      if (city) formData.append('location', city);
      if (roastMode) formData.append('roastMode', 'true');
      for (const img of images) {
        formData.append('images', img.file);
      }

      const res = await fetch(`${API_URL}/api/boba`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();

      // Store the conversationId on the window for subsequent messages
      if (data.conversationId && !win.conversationId) {
        onUpdate(win.id, { conversationId: data.conversationId });
      }

      const raw = data.response || data.message || "Hmm, I couldn't think of a response!";
      const products = data.products || [];
      const quickReplies = data.quickReplies || [];
      play('receive');
      setMessages(prev => [...prev, {
        role: 'assistant', content: stripMarkdown(raw), timestamp: new Date(), products, quickReplies,
      }]);

      if (products.length > 0) {
        try {
          const existing = JSON.parse(localStorage.getItem('boardwalk_suggestions') || '[]');
          const suggestion = {
            label: prompt,
            products: products.slice(0, 6).map(p => ({
              title: p.title, thumbnail: p.thumbnail, price: p.price, link: p.link,
            })),
            timestamp: new Date().toISOString(),
          };
          const updatedSuggestions = [suggestion, ...existing].slice(0, 10);
          localStorage.setItem('boardwalk_suggestions', JSON.stringify(updatedSuggestions));
        } catch {}
      }
    } catch (err) {
      const isNetworkError = err instanceof TypeError;
      const errorContent = isNetworkError
        ? "Couldn't reach the server. Check your connection and try again."
        : "Something went wrong on my end. Try again in a moment.";
      setMessages(prev => [...prev, {
        role: 'assistant', content: errorContent, timestamp: new Date(), products: [], isError: true, retryPrompt: prompt,
      }]);
    } finally {
      setLoading(false);
    }
  }, [loading, messages, city, roastMode, token, setMessages]);

  const handleSend = useCallback(() => {
    const trimmed = input.trim();
    const imagesToSend = [...pendingImages];
    setPendingImages([]);
    sendMessage(trimmed, imagesToSend);
  }, [input, pendingImages, sendMessage]);

  const handleRetry = useCallback((retryPrompt) => {
    setMessages(prev => {
      const errorIdx = prev.findLastIndex(m => m.isError);
      if (errorIdx === -1) return prev;
      return prev.filter((_, i) => i !== errorIdx && i !== errorIdx - 1);
    });
    setInput(retryPrompt);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [setMessages]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const windowStyle = maximized
    ? { position: 'fixed', top: 36, left: 0, right: 0, bottom: 0, zIndex: isActive ? 20 : 10 }
    : { position: 'absolute', left: pos.x, top: pos.y, width: size.w, zIndex: isActive ? 20 : 10 };

  const bodyHeight = maximized ? undefined : size.h - 60;

  const t = darkMode ? {
    bodyBg: '#1e1e1e', bubbleBot: '#2d2d2d', bubbleUser: '#005c4b',
    text: '#e0e0e0', textMuted: '#888', inputBg: '#333', inputBorder: '#555',
    inputAreaBg: '#252525', border: '#444', panelBg: '#252525', panelHeaderBg: '#333',
    userImgBorder: '#005c4b', productBg: '#2d2d2d', productBorder: '#444',
    productText: '#bbb', highlight: '#554400',
  } : {
    bodyBg: '#fff', bubbleBot: '#F0F0F0', bubbleUser: '#DCF8C6',
    text: '#222', textMuted: '#999', inputBg: '#fff', inputBorder: '#ccc',
    inputAreaBg: '#fafafa', border: '#ddd', panelBg: '#fff', panelHeaderBg: '#ECE9D8',
    userImgBorder: '#c5e8a7', productBg: '#fff', productBorder: '#e0e0e0',
    productText: '#555', highlight: '#fff3aa',
  };

  const searchLower = searchQuery.trim().toLowerCase();
  const msgMatchesSearch = (msg) => showSearch && searchLower && msg.content && msg.content.toLowerCase().includes(searchLower);

  const titleBarBg = 'linear-gradient(180deg, #0A246A 0%, #3A6EA5 8%, #4A86C8 40%, #3A6EA5 88%, #0A246A 100%)';

  return (
    <div
      ref={windowRef}
      onMouseDown={() => onActivate(win.id)}
      style={{
        ...windowStyle,
        display: 'flex',
        flexDirection: 'column',
        userSelect: resizing ? 'none' : undefined,
      }}
    >
      {!maximized && !minimized && HANDLES.map(({ key, cursor, style }) => (
        <div
          key={key}
          onMouseDown={onResizeMouseDown(key)}
          style={{ position: 'absolute', ...style, cursor, zIndex: 20 }}
        />
      ))}

      <div
        onMouseDown={onTitleMouseDown}
        style={{
          background: titleBarBg,
          padding: '3px 4px', display: 'flex', alignItems: 'center', gap: '4px',
          borderRadius: '8px 8px 0 0',
          cursor: maximized ? 'default' : 'grab', userSelect: 'none',
        }}
      >
        <div style={{
          width: '16px', height: '16px', background: '#fff', borderRadius: '2px',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', flexShrink: 0,
        }}><IconNotepad size={10} /></div>
        <span style={{ color: '#fff', fontSize: '12px', fontWeight: 700, flex: 1, fontFamily: 'Tahoma, sans-serif' }}>
          Boba&apos;s Style Studio - Notepad
        </span>
        <div style={{ display: 'flex', gap: '2px' }}>
          <button onClick={() => setMinimized(m => !m)} style={{
            width: '21px', height: '21px', border: 'none', borderRadius: '3px',
            background: 'linear-gradient(180deg, #3C8FD2 0%, #2A6EAF 100%)',
            color: '#fff', fontSize: '14px', lineHeight: '14px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}><IconMinimize size={10} /></button>
          <button onClick={() => { setMaximized(m => !m); setMinimized(false); }} style={{
            width: '21px', height: '21px', border: 'none', borderRadius: '3px',
            background: 'linear-gradient(180deg, #3C8FD2 0%, #2A6EAF 100%)',
            color: '#fff', fontSize: '11px', lineHeight: '11px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>{maximized ? <IconRestore size={10} /> : <IconMaximize size={10} />}</button>
          <button onClick={() => onClose(win.id)} style={{
            width: '21px', height: '21px', border: 'none', borderRadius: '3px',
            background: 'linear-gradient(180deg, #E08356 0%, #C0513C 100%)',
            color: '#fff', fontSize: '13px', lineHeight: '13px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}><IconClose size={10} /></button>
        </div>
      </div>

      {!minimized && (
        <div style={{
          background: '#ECE9D8', padding: '2px 6px', fontSize: '11px',
          fontFamily: 'Tahoma, sans-serif', color: '#000', display: 'flex', gap: '12px',
          border: '1px solid #ccc',
          borderTop: 'none',
          position: 'relative',
        }}>
          <span
            onClick={(e) => { e.stopPropagation(); setShowFileMenu(f => !f); setShowEditMenu(false); }}
            style={{ cursor: 'pointer', padding: '1px 4px', background: showFileMenu ? '#316AC5' : 'transparent', color: showFileMenu ? '#fff' : '#000', borderRadius: '2px' }}
          ><u>F</u>ile</span>
          <span
            onClick={(e) => { e.stopPropagation(); setShowEditMenu(f => !f); setShowFileMenu(false); }}
            style={{ cursor: 'pointer', padding: '1px 4px', background: showEditMenu ? '#316AC5' : 'transparent', color: showEditMenu ? '#fff' : '#000', borderRadius: '2px' }}
          ><u>E</u>dit</span>
          <span
            onClick={handleToggleSearch}
            style={{ cursor: 'pointer', padding: '1px 4px', background: showSearch ? '#316AC5' : 'transparent', color: showSearch ? '#fff' : '#000', borderRadius: '2px' }}
          ><u>S</u>earch</span>
          <span
            onClick={() => { setShowHelp(true); setShowFileMenu(false); setShowEditMenu(false); }}
            style={{ cursor: 'pointer', padding: '1px 4px', borderRadius: '2px' }}
          ><u>H</u>elp</span>
          <span
            onClick={() => {
              setShowFileMenu(false); setShowEditMenu(false);
              setMessages(prev => [...prev, {
                role: 'assistant',
                content: "Love it! Let's build an outfit around something you already own. How would you like to share your piece?",
                timestamp: new Date(),
                products: [],
                reverseStyleInput: true,
              }]);
            }}
            style={{ cursor: 'pointer', padding: '1px 4px', borderRadius: '2px' }}
          ><u>B</u>uild</span>
          <span style={{ marginLeft: 'auto' }} />
          <span
            onClick={onToggleRoast}
            style={{
              cursor: 'pointer', padding: '1px 6px', borderRadius: '2px',
              background: roastMode ? '#C0513C' : 'transparent',
              color: roastMode ? '#fff' : '#888',
              fontSize: '10px', fontWeight: 600, userSelect: 'none',
              border: roastMode ? '1px solid #8a2010' : '1px solid #bbb',
              transition: 'all 0.2s',
            }}
            title={roastMode ? 'Roast Mode ON' : 'Roast Mode OFF'}
          >
            Roast
          </span>

          {showFileMenu && (
            <div style={{
              position: 'absolute', top: '100%', left: 0, zIndex: 30,
              background: '#fff', border: '1px solid #ccc',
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
                onClick={() => { setShowFileMenu(false); onClose(win.id); }}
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

          {showEditMenu && (
            <div style={{
              position: 'absolute', top: '100%', left: 30, zIndex: 30,
              background: '#fff', border: '1px solid #ccc',
              boxShadow: '2px 2px 6px rgba(0,0,0,0.2)',
              minWidth: '160px', padding: '2px 0',
              fontFamily: 'Tahoma, sans-serif', fontSize: '11px',
            }}>
              <div
                onClick={onToggleDarkMode}
                style={{ padding: '4px 14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                onMouseEnter={e => e.currentTarget.style.background = '#316AC5'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                onMouseOver={e => e.currentTarget.style.color = '#fff'}
                onMouseOut={e => e.currentTarget.style.color = '#000'}
              >
                <div style={{
                  width: '28px', height: '14px', borderRadius: '7px',
                  background: darkMode ? '#4CAF50' : '#bbb',
                  position: 'relative', flexShrink: 0,
                  transition: 'background 0.25s',
                }}>
                  <div style={{
                    width: '10px', height: '10px', borderRadius: '50%',
                    background: '#fff',
                    position: 'absolute', top: '2px',
                    left: darkMode ? '16px' : '2px',
                    transition: 'left 0.25s',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
                  }} />
                </div>
                Dark Mode
              </div>
            </div>
          )}
        </div>
      )}

      {!minimized && (
        <div style={{
          flex: maximized ? 1 : undefined,
          height: maximized ? undefined : Math.max(MIN_H - 60, bodyHeight),
          display: 'flex', flexDirection: 'column', background: t.bodyBg,
          border: '1px solid #ccc',
          borderTop: 'none',
          boxShadow: '2px 2px 10px rgba(0,0,0,0.35)',
          position: 'relative', transition: 'background 0.3s', overflow: 'hidden',
        }}>
          {bobaRain && <BobaRain />}

          {showHistory && (
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
              background: t.panelBg, zIndex: 25, display: 'flex', flexDirection: 'column',
            }}>
              <div style={{
                padding: '10px 14px', borderBottom: `1px solid ${t.border}`,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: t.panelHeaderBg,
              }}>
                <span style={{ fontWeight: 600, fontSize: '0.85rem', fontFamily: 'Tahoma, sans-serif', color: t.text }}>Chat History</span>
                <button
                  onClick={() => setShowHistory(false)}
                  style={{
                    width: '20px', height: '20px', borderRadius: '2px',
                    border: '1px solid #ccc', background: t.panelHeaderBg,
                    cursor: 'pointer', fontSize: '12px', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', color: t.text,
                  }}
                ><IconClose size={10} /></button>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
                {historyLoading ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: t.textMuted, fontSize: '0.8rem' }}>
                    Loading conversations...
                  </div>
                ) : history.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: t.textMuted, fontSize: '0.8rem' }}>
                    No past conversations yet.
                  </div>
                ) : (
                  history.map(conv => (
                    <div
                      key={conv._id}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        padding: '8px 10px', borderBottom: `1px solid ${t.border}`,
                        cursor: 'pointer', fontSize: '0.8rem', color: t.text,
                        background: win.conversationId === conv._id ? (darkMode ? '#3A6EA5' : '#D4E4F7') : 'transparent',
                      }}
                      onMouseEnter={e => { if (win.conversationId !== conv._id) e.currentTarget.style.background = darkMode ? '#333' : '#E8F0FE'; }}
                      onMouseLeave={e => { if (win.conversationId !== conv._id) e.currentTarget.style.background = 'transparent'; }}
                    >
                      <div style={{ flex: 1 }} onClick={() => handleLoadSession(conv)}>
                        <div style={{ fontWeight: 600, marginBottom: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {conv.preview}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: t.textMuted }}>
                          {new Date(conv.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          {' \u00B7 '}
                          {conv.messageCount} messages
                        </div>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteSession(conv._id); }}
                        style={{
                          width: '20px', height: '20px', borderRadius: '2px',
                          border: 'none', background: 'transparent',
                          cursor: 'pointer', fontSize: '12px', color: t.textMuted,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          flexShrink: 0,
                        }}
                        title="Delete"
                      ><IconClose size={10} /></button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {showHelp && (
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
              background: t.panelBg, zIndex: 25, display: 'flex', flexDirection: 'column',
            }}>
              <div style={{
                padding: '10px 14px', borderBottom: `1px solid ${t.border}`,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: t.panelHeaderBg,
              }}>
                <span style={{ fontWeight: 600, fontSize: '0.85rem', fontFamily: 'Tahoma, sans-serif', color: t.text }}>Help - About Boba</span>
                <button
                  onClick={() => setShowHelp(false)}
                  style={{
                    width: '20px', height: '20px', borderRadius: '2px',
                    border: '1px solid #ccc', background: t.panelHeaderBg,
                    cursor: 'pointer', fontSize: '12px', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', color: t.text,
                  }}
                ><IconClose size={10} /></button>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', fontSize: '0.8rem', lineHeight: 1.7, color: t.text, fontFamily: 'Tahoma, sans-serif' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                  <img src={bobaImg} alt="Boba" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1rem' }}>Meet Boba</div>
                    <div style={{ color: t.textMuted, fontSize: '0.75rem' }}>Your Personal Stylist</div>
                  </div>
                </div>

                <p style={{ marginBottom: '12px' }}>
                  Boba is your personal fashion stylist, here to help you look and feel your best. She brings a sharp eye for style, honest opinions, and personalized recommendations to every conversation.
                </p>

                <div style={{ fontWeight: 700, marginBottom: '6px', fontSize: '0.85rem' }}>What Boba Can Do</div>
                <p style={{ marginBottom: '4px' }}>Suggest complete outfits for any occasion, whether it's date night, work, casual weekends, or special events.</p>
                <p style={{ marginBottom: '4px' }}>Recommend specific pieces with real brands and price estimates you can actually shop.</p>
                <p style={{ marginBottom: '4px' }}>Analyze your outfit photos and give honest feedback with suggestions for improvement.</p>
                <p style={{ marginBottom: '4px' }}>Factor in your local weather so her suggestions are always practical.</p>
                <p style={{ marginBottom: '12px' }}>Remember your style preferences across conversations to give better advice over time.</p>

                <div style={{ fontWeight: 700, marginBottom: '6px', fontSize: '0.85rem' }}>How to Get the Most Out of Boba</div>
                <p style={{ marginBottom: '4px' }}>Be specific about the occasion, budget, and vibe you're going for.</p>
                <p style={{ marginBottom: '4px' }}>Upload photos of outfits you're considering for her honest feedback.</p>
                <p style={{ marginBottom: '4px' }}>Tell her your favorite brands, colors, or styles so she can learn your taste.</p>
                <p style={{ marginBottom: '4px' }}>Try Roast Mode for brutally honest (but always helpful) style critiques.</p>
                <p style={{ marginBottom: '12px' }}>Ask for alternatives if a suggestion doesn't feel right. She loves a challenge.</p>

                <div style={{ fontWeight: 700, marginBottom: '6px', fontSize: '0.85rem' }}>Boba's Rating System</div>
                <p style={{ marginBottom: '4px' }}>{'\uD83E\uDDCB\uD83E\uDDCB\uD83E\uDDCB'} Perfect fit for what you asked</p>
                <p style={{ marginBottom: '4px' }}>{'\uD83E\uDDCB\uD83E\uDDCB'} Solid option, worth considering</p>
                <p style={{ marginBottom: '12px' }}>{'\uD83E\uDDCB'} Decent, but she thinks you can do better</p>

                <div style={{ fontWeight: 700, marginBottom: '6px', fontSize: '0.85rem' }}>Style from Image</div>
                <p style={{ marginBottom: '4px' }}>Tap the palette icon next to the camera button to upload any image. A photo from Instagram, a screenshot of a room, a sunset, anything with colors that inspire you.</p>
                <p style={{ marginBottom: '4px' }}>Boba will extract the dominant color palette, identify the mood, and find matching products from the catalog.</p>
                <p style={{ marginBottom: '4px' }}>Results appear as a palette card with color swatches, a mood tag, and shoppable product suggestions.</p>
                <p style={{ marginBottom: '12px' }}>Hit "Save Palette" to store your favorite palettes to your profile for future reference.</p>

                <div style={{ fontWeight: 700, marginBottom: '6px', fontSize: '0.85rem' }}>Reverse Styling</div>
                <p style={{ marginBottom: '4px' }}>Click "Build around my piece" to start an outfit from something you already own.</p>
                <p style={{ marginBottom: '4px' }}>Share your item by uploading a photo, pasting a product link, or describing it in words.</p>
                <p style={{ marginBottom: '4px' }}>Boba will identify your piece and find complementary items that coordinate on color, style, and season.</p>
                <p style={{ marginBottom: '4px' }}>Your piece appears with a "YOUR PIECE" badge, plus new finds below it. Save the whole outfit to your Planner.</p>
                <p style={{ marginBottom: '12px' }}>You can also start Reverse Styling from the Planner by clicking "Build around this" on any saved item.</p>

                <div style={{ fontWeight: 700, marginBottom: '6px', fontSize: '0.85rem' }}>Pro Tips</div>
                <p style={{ marginBottom: '4px' }}>The more you chat with Boba, the better she gets at understanding your personal style.</p>
                <p style={{ marginBottom: '4px' }}>She works with real product data and current pricing.</p>
                <p style={{ marginBottom: '4px' }}>Use the pin button on product cards to save items to your Outfit Planner.</p>
                <p style={{ marginBottom: '4px' }}>Use Search in the menu bar to find specific messages in your conversation.</p>
              </div>
            </div>
          )}

          {showSearch && (
            <div style={{
              padding: '6px 10px', borderBottom: `1px solid ${t.border}`,
              display: 'flex', gap: '6px', alignItems: 'center',
              background: t.panelHeaderBg,
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t.textMuted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Find in conversation..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{
                  flex: 1, padding: '4px 8px', border: `1px solid ${t.inputBorder}`,
                  borderRadius: '3px', fontSize: '11px', fontFamily: 'Tahoma, sans-serif',
                  outline: 'none', background: t.inputBg, color: t.text,
                }}
              />
              {searchLower && (
                <span style={{ fontSize: '10px', color: t.textMuted, whiteSpace: 'nowrap' }}>
                  {messages.filter(m => msgMatchesSearch(m)).length} found
                </span>
              )}
              <button
                onClick={() => { setShowSearch(false); setSearchQuery(''); }}
                style={{
                  width: '18px', height: '18px', borderRadius: '2px',
                  border: 'none', background: 'transparent',
                  cursor: 'pointer', fontSize: '11px', color: t.textMuted,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              ><IconClose size={10} /></button>
            </div>
          )}

          <div style={{
            flex: 1, overflowY: 'auto', padding: '12px 14px',
            display: 'flex', flexDirection: 'column', gap: '12px',
          }}>
            {messages.map((msg, i) => (
              <div key={i} style={{
                borderRadius: '8px', padding: msgMatchesSearch(msg) ? '4px' : 0,
                background: msgMatchesSearch(msg) ? t.highlight : 'transparent',
                transition: 'background 0.2s',
              }}>
                {msg.role === 'assistant' ? (
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                    <img src={bobaImg} alt="Boba" style={{
                      width: '32px', height: '32px', borderRadius: '50%',
                      objectFit: 'cover', flexShrink: 0, marginTop: '2px',
                    }} />
                    <div>
                      {msg.paletteData ? (
                        <div style={{
                          background: t.bubbleBot, borderRadius: '4px 12px 12px 12px',
                          padding: '12px 14px', maxWidth: '420px', color: t.text,
                          overflowWrap: 'break-word', wordWrap: 'break-word',
                        }}>
                          {msg.paletteData.imagePreview && (
                            <img
                              src={msg.paletteData.imagePreview}
                              alt="Source"
                              style={{
                                width: '100%', height: '120px', objectFit: 'cover',
                                borderRadius: '6px', marginBottom: '10px',
                              }}
                            />
                          )}
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap' }}>
                            {msg.paletteData.colors.map((color, ci) => (
                              <div key={ci} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                                <div style={{
                                  width: '32px', height: '32px', borderRadius: '50%',
                                  background: color, border: `2px solid ${darkMode ? '#555' : '#e0e0e0'}`,
                                  boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                                }} />
                                <span style={{ fontSize: '0.6rem', color: t.textMuted, fontFamily: 'monospace' }}>
                                  {color}
                                </span>
                              </div>
                            ))}
                          </div>
                          <span style={{
                            display: 'inline-block', padding: '2px 10px', borderRadius: '999px',
                            background: darkMode ? '#444' : '#E8F5E9', color: darkMode ? '#aed581' : '#2E7D32',
                            fontSize: '0.7rem', fontWeight: 600, marginBottom: '8px',
                          }}>
                            {msg.paletteData.mood}
                          </span>
                          <div style={{ fontSize: '0.8rem', lineHeight: 1.5, marginBottom: '8px' }}>
                            <strong>Boba styled this palette for you:</strong>
                            <br />
                            {msg.paletteData.outfit}
                          </div>
                          <button
                            onClick={() => {
                              handleSavePaletteLocal(msg.paletteData);
                              setMessages(prev => prev.map((m, mi) =>
                                mi === i ? { ...m, paletteSaved: true } : m
                              ));
                            }}
                            disabled={msg.paletteSaved}
                            style={{
                              padding: '5px 14px', fontSize: '0.75rem', fontWeight: 600,
                              borderRadius: '999px', cursor: msg.paletteSaved ? 'default' : 'pointer',
                              border: `1px solid ${msg.paletteSaved ? (darkMode ? '#555' : '#ccc') : (darkMode ? '#aed581' : '#4CAF50')}`,
                              background: msg.paletteSaved ? (darkMode ? '#333' : '#f5f5f5') : 'transparent',
                              color: msg.paletteSaved ? t.textMuted : (darkMode ? '#aed581' : '#4CAF50'),
                              transition: 'all 0.2s',
                            }}
                          >
                            {msg.paletteSaved ? 'Palette Saved' : 'Save Palette'}
                          </button>
                        </div>
                      ) : msg.reverseStyleInput ? (
                        <div style={{
                          background: t.bubbleBot, borderRadius: '4px 12px 12px 12px',
                          padding: '12px 14px', maxWidth: '420px', color: t.text,
                          overflowWrap: 'break-word', wordWrap: 'break-word',
                        }}>
                          <div style={{ fontSize: '0.85rem', lineHeight: 1.5, marginBottom: '12px' }}>
                            {renderMessageContent(msg.content)}
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <button
                              onClick={() => reverseStyleImageRef.current?.click()}
                              disabled={reverseStyleLoading}
                              style={{
                                padding: '8px 14px', fontSize: '0.8rem', fontWeight: 500,
                                fontFamily: FONT, borderRadius: '8px', cursor: 'pointer',
                                border: `1px solid ${darkMode ? '#555' : '#d0c4b8'}`,
                                background: darkMode ? '#333' : '#FFF8F0',
                                color: t.text, display: 'flex', alignItems: 'center', gap: '8px',
                                transition: 'background 0.15s',
                              }}
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                <circle cx="8.5" cy="8.5" r="1.5" />
                                <polyline points="21 15 16 10 5 21" />
                              </svg>
                              Upload a photo
                            </button>
                            <button
                              onClick={() => { setInputModal({ type: 'url' }); setModalValue(''); }}
                              disabled={reverseStyleLoading}
                              style={{
                                padding: '8px 14px', fontSize: '0.8rem', fontWeight: 500,
                                fontFamily: FONT, borderRadius: '8px', cursor: 'pointer',
                                border: `1px solid ${darkMode ? '#555' : '#d0c4b8'}`,
                                background: darkMode ? '#333' : '#FFF8F0',
                                color: t.text, display: 'flex', alignItems: 'center', gap: '8px',
                                transition: 'background 0.15s',
                              }}
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                              </svg>
                              Paste a product link
                            </button>
                            <button
                              onClick={() => { setInputModal({ type: 'description' }); setModalValue(''); }}
                              disabled={reverseStyleLoading}
                              style={{
                                padding: '8px 14px', fontSize: '0.8rem', fontWeight: 500,
                                fontFamily: FONT, borderRadius: '8px', cursor: 'pointer',
                                border: `1px solid ${darkMode ? '#555' : '#d0c4b8'}`,
                                background: darkMode ? '#333' : '#FFF8F0',
                                color: t.text, display: 'flex', alignItems: 'center', gap: '8px',
                                transition: 'background 0.15s',
                              }}
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                              Describe it
                            </button>
                          </div>
                          <input
                            ref={reverseStyleImageRef}
                            type="file"
                            accept="image/*"
                            onChange={handleReverseStyleImageSelect}
                            style={{ display: 'none' }}
                          />
                        </div>
                      ) : msg.reverseStyleResult ? (
                        <div style={{ maxWidth: '420px' }}>
                          <div style={{
                            background: t.bubbleBot, borderRadius: '4px 12px 12px 12px',
                            padding: '12px 14px', color: t.text, marginBottom: '8px',
                            overflowWrap: 'break-word', wordWrap: 'break-word',
                          }}>
                            {/* Anchor item card — XP groupbox style */}
                            <div style={{
                              border: `1px solid ${darkMode ? '#555' : '#ccc'}`,
                              padding: '8px', marginBottom: '10px',
                              background: darkMode ? '#3a3a3a' : '#ECE9D8',
                            }}>
                              <div style={{
                                fontSize: '0.65rem', fontWeight: 700, fontFamily: 'Tahoma, sans-serif',
                                color: darkMode ? '#ccc' : '#000', marginBottom: '6px',
                                borderBottom: `1px solid ${darkMode ? '#555' : '#ccc'}`, paddingBottom: '3px',
                              }}>
                                Your Piece
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {msg.reverseStyleResult.anchorItem.thumbnail && (
                                  <img
                                    src={msg.reverseStyleResult.anchorItem.thumbnail}
                                    alt={msg.reverseStyleResult.anchorItem.item}
                                    style={{ width: '50px', height: '50px', objectFit: 'cover', border: '1px solid #ccc' }}
                                  />
                                )}
                                <div>
                                  <div style={{ fontWeight: 600, fontSize: '0.85rem', fontFamily: 'Tahoma, sans-serif' }}>
                                    {msg.reverseStyleResult.anchorItem.item}
                                  </div>
                                  <div style={{ fontSize: '0.7rem', color: t.textMuted, fontFamily: 'Tahoma, sans-serif' }}>
                                    {msg.reverseStyleResult.anchorItem.colors?.join(', ')} {msg.reverseStyleResult.anchorItem.style} {msg.reverseStyleResult.anchorItem.category}
                                  </div>
                                </div>
                              </div>
                            </div>
                            {/* Arrow connector */}
                            <div style={{ textAlign: 'center', fontSize: '1rem', color: t.textMuted, margin: '4px 0' }}>
                              + styled with
                            </div>
                            {/* Boba's response */}
                            <div style={{ fontSize: '0.85rem', lineHeight: 1.5 }}>
                              {renderMessageContent(msg.content)}
                            </div>
                            {/* Save to planner button */}
                            <button
                              onClick={() => {
                                try {
                                  const existing = JSON.parse(localStorage.getItem('boardwalk_planner_outfits') || '[]');
                                  const anchor = msg.reverseStyleResult.anchorItem;
                                  const anchorEntry = {
                                    id: Date.now().toString(),
                                    label: 'Reverse Style',
                                    title: anchor.item,
                                    thumbnail: anchor.thumbnail || '',
                                    price: anchor.price || 0,
                                    link: anchor.link || '',
                                    styledAround: null,
                                    timestamp: new Date().toISOString(),
                                  };
                                  const complementary = (msg.products || []).slice(0, 5).map((p, pi) => ({
                                    id: (Date.now() + pi + 1).toString(),
                                    label: 'Reverse Style',
                                    title: p.title,
                                    thumbnail: p.thumbnail,
                                    price: p.price,
                                    link: p.link,
                                    styledAround: anchor.item,
                                    timestamp: new Date().toISOString(),
                                  }));
                                  const allNewItems = [anchorEntry, ...complementary];
                                  // Update localStorage cache
                                  const updatedItems = [...allNewItems, ...existing].slice(0, 30);
                                  localStorage.setItem('boardwalk_planner_outfits', JSON.stringify(updatedItems));
                                  // Save to API
                                  if (token) {
                                    fetch(`${API_URL}/api/planner/save`, {
                                      method: 'POST',
                                      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                                      body: JSON.stringify({ items: allNewItems }),
                                    }).catch(() => {});
                                  }
                                  setMessages(prev => prev.map((m, mi) =>
                                    mi === i ? { ...m, reverseStyleSaved: true } : m
                                  ));
                                } catch {}
                              }}
                              disabled={msg.reverseStyleSaved}
                              style={{
                                marginTop: '10px', padding: '4px 16px', fontSize: '0.75rem', fontWeight: 600,
                                fontFamily: 'Tahoma, sans-serif',
                                borderRadius: '3px', cursor: msg.reverseStyleSaved ? 'default' : 'pointer',
                                border: '1px solid #ccc',
                                background: msg.reverseStyleSaved ? (darkMode ? '#444' : '#d4d0c8') : (darkMode ? '#3a3a3a' : '#ECE9D8'),
                                color: msg.reverseStyleSaved ? t.textMuted : t.text,
                                boxShadow: 'none',
                              }}
                            >
                              {msg.reverseStyleSaved ? 'Saved to Planner' : 'Save to Planner'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div style={{
                          background: t.bubbleBot, borderRadius: '4px 12px 12px 12px',
                          padding: '10px 14px', fontSize: '0.85rem', lineHeight: 1.5, color: t.text,
                          maxWidth: '420px', overflowWrap: 'break-word', wordWrap: 'break-word',
                        }}>
                          {renderMessageContent(msg.content)}
                        </div>
                      )}
                      <ProductCards products={msg.products} label={messages[i - 1]?.content || 'Outfit'} darkMode={darkMode} />
                      {msg.isError && (
                        <button
                          onClick={() => handleRetry(msg.retryPrompt)}
                          style={{
                            marginTop: '6px', padding: '3px 10px', fontSize: '0.75rem',
                            background: 'transparent', border: `1px solid ${t.textMuted}`,
                            borderRadius: '12px', cursor: 'pointer', color: t.textMuted,
                          }}
                        >
                          <><IconRetry size={12} /> Retry</>
                        </button>
                      )}
                      <div style={{ fontSize: '0.65rem', color: t.textMuted, marginTop: '3px' }}>
                        {formatTime(msg.timestamp)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <div>
                      {msg.images && msg.images.length > 0 && (
                        <div style={{
                          display: 'flex', gap: '4px', justifyContent: 'flex-end',
                          marginBottom: '4px', flexWrap: 'wrap', maxWidth: '420px',
                        }}>
                          {msg.images.map((src, imgIdx) => (
                            <img
                              key={imgIdx}
                              src={src}
                              alt={`Uploaded ${imgIdx + 1}`}
                              style={{
                                width: msg.images.length === 1 ? '200px' : '100px',
                                height: msg.images.length === 1 ? '200px' : '100px',
                                objectFit: 'cover', borderRadius: '10px',
                                border: `1px solid ${t.userImgBorder}`,
                              }}
                            />
                          ))}
                        </div>
                      )}
                      <div style={{
                        background: t.bubbleUser, borderRadius: '12px 4px 12px 12px',
                        padding: '10px 14px', fontSize: '0.85rem', lineHeight: 1.5, color: t.text,
                        maxWidth: '420px', overflowWrap: 'break-word', wordWrap: 'break-word',
                      }}>
                        {linkifyLine(msg.content, `u${i}`)}
                      </div>
                      <div style={{ fontSize: '0.65rem', color: t.textMuted, marginTop: '3px', textAlign: 'right' }}>
                        {formatTime(msg.timestamp)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {(loading || styleFromImageLoading || reverseStyleLoading) && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                <img src={bobaImg} alt="Boba" style={{
                  width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0,
                }} />
                {(styleFromImageLoading || reverseStyleLoading) ? (
                  <div style={{
                    background: t.bubbleBot, borderRadius: '4px 12px 12px 12px',
                    padding: '10px 18px', fontSize: '0.8rem', color: t.textMuted,
                    display: 'flex', gap: '8px', alignItems: 'center',
                  }}>
                    <div style={{
                      width: '16px', height: '16px', border: `2px solid ${darkMode ? '#555' : '#ccc'}`,
                      borderTopColor: darkMode ? '#aed581' : '#4CAF50',
                      borderRadius: '50%', animation: 'spin 0.8s linear infinite',
                    }} />
                    {reverseStyleLoading ? 'Building your outfit...' : 'Extracting palette...'}
                  </div>
                ) : (
                  <div style={{
                    background: t.bubbleBot, borderRadius: '4px 12px 12px 12px',
                    padding: '10px 18px', fontSize: '1.1rem', color: t.textMuted,
                    display: 'flex', gap: '4px', alignItems: 'center',
                  }}>
                    <span className="typing-dot" style={{ animationDelay: '0ms' }}>.</span>
                    <span className="typing-dot" style={{ animationDelay: '200ms' }}>.</span>
                    <span className="typing-dot" style={{ animationDelay: '400ms' }}>.</span>
                  </div>
                )}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {!loading && (() => {
            const lastAssistant = [...messages].reverse().find(m => m.role === 'assistant');
            const chips = lastAssistant?.quickReplies;
            if (!chips || chips.length === 0) return null;
            return (
              <div style={{
                padding: '8px 12px 4px',
                display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center',
              }}>
                {chips.map((chip) => (
                  <button
                    key={chip}
                    onClick={() => sendMessage(chip)}
                    style={{
                      padding: '5px 12px', fontSize: '0.75rem', fontWeight: 500,
                      fontFamily: FONT, color: darkMode ? '#e0e0e0' : '#5C4033',
                      background: darkMode ? '#333' : '#F5F0EB',
                      border: `1px solid ${darkMode ? '#555' : 'rgba(92, 64, 51, 0.2)'}`,
                      borderRadius: '999px', cursor: 'pointer',
                      transition: 'background 0.15s, border-color 0.15s',
                      whiteSpace: 'nowrap',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = darkMode ? '#444' : '#EDE5DA';
                      e.currentTarget.style.borderColor = darkMode ? '#777' : 'rgba(92, 64, 51, 0.4)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = darkMode ? '#333' : '#F5F0EB';
                      e.currentTarget.style.borderColor = darkMode ? '#555' : 'rgba(92, 64, 51, 0.2)';
                    }}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            );
          })()}

          {pendingImages.length > 0 && (
            <div style={{
              padding: '8px 12px 0', borderTop: `1px solid ${t.border}`, background: t.inputAreaBg,
              display: 'flex', gap: '6px', flexWrap: 'wrap',
            }}>
              {pendingImages.map((img, idx) => (
                <div key={idx} style={{ position: 'relative', width: '52px', height: '52px' }}>
                  <img
                    src={img.preview}
                    alt={`Upload ${idx + 1}`}
                    style={{
                      width: '52px', height: '52px', objectFit: 'cover',
                      borderRadius: '6px', border: `1px solid ${t.border}`,
                    }}
                  />
                  <button
                    onClick={() => handleRemoveImage(idx)}
                    style={{
                      position: 'absolute', top: -4, right: -4,
                      width: '16px', height: '16px', borderRadius: '50%',
                      border: 'none', background: '#666', color: '#fff',
                      fontSize: '10px', lineHeight: '16px', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      padding: 0,
                    }}
                  ><IconClose size={8} /></button>
                </div>
              ))}
            </div>
          )}

          <div style={{
            padding: '10px 12px', borderTop: pendingImages.length > 0 ? 'none' : `1px solid ${t.border}`,
            display: 'flex', gap: '8px', alignItems: 'center', background: t.inputAreaBg,
          }}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageSelect}
              style={{ display: 'none' }}
            />
            <input
              ref={styleFromImageInputRef}
              type="file"
              accept="image/*"
              onChange={handleStyleFromImageSelect}
              style={{ display: 'none' }}
            />
            <button
              onClick={() => styleFromImageInputRef.current?.click()}
              disabled={loading || styleFromImageLoading || reverseStyleLoading}
              title="Style from image"
              style={{
                width: '36px', height: '36px', borderRadius: '50%',
                border: 'none', cursor: loading || styleFromImageLoading || reverseStyleLoading ? 'default' : 'pointer',
                background: 'transparent', color: loading || styleFromImageLoading || reverseStyleLoading ? (darkMode ? '#555' : '#ccc') : t.textMuted,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, transition: 'color 0.2s', fontSize: '18px',
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
                <circle cx="17.5" cy="10" r=".5" fill="currentColor" />
                <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
                <circle cx="6.5" cy="12" r=".5" fill="currentColor" />
                <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.04-.24-.3-.39-.65-.39-1.04 0-.83.67-1.5 1.5-1.5H16c3.31 0 6-2.69 6-6 0-5.17-4.5-9-10-9z" />
              </svg>
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={loading || pendingImages.length >= 5}
              title="Upload image"
              style={{
                width: '36px', height: '36px', borderRadius: '50%',
                border: 'none', cursor: loading || pendingImages.length >= 5 ? 'default' : 'pointer',
                background: 'transparent', color: loading || pendingImages.length >= 5 ? (darkMode ? '#555' : '#ccc') : t.textMuted,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, transition: 'color 0.2s', fontSize: '18px',
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
            </button>
            <input
              ref={inputRef}
              type="text"
              placeholder={pendingImages.length > 0 ? 'Add a message or just send the image...' : 'Ask me anything about style...'}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              style={{
                flex: 1, padding: '10px 14px', border: `1px solid ${t.inputBorder}`,
                borderRadius: '20px', fontSize: '0.85rem', fontFamily: FONT, outline: 'none',
                background: t.inputBg, color: t.text,
              }}
            />
            <button
              onClick={handleSend}
              disabled={loading || (!input.trim() && pendingImages.length === 0)}
              style={{
                width: '36px', height: '36px', borderRadius: '50%',
                border: 'none', cursor: 'pointer',
                background: loading || (!input.trim() && pendingImages.length === 0) ? (darkMode ? '#555' : '#ccc') : '#4CAF50',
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

      {!minimized && (
        <div style={{ height: '1px', background: '#ccc', borderRadius: '0 0 4px 4px' }} />
      )}

      {inputModal && (
        <InputModal
          type={inputModal.type}
          value={modalValue}
          onChange={setModalValue}
          inputRef={modalInputRef}
          onSubmit={() => {
            if (modalValue.trim()) {
              handleReverseStyleSubmit(inputModal.type, modalValue.trim());
              setInputModal(null);
              setModalValue('');
            }
          }}
          onClose={() => { setInputModal(null); setModalValue(''); }}
        />
      )}
    </div>
  );
}

function InputModal({ type, value, onChange, inputRef, onSubmit, onClose }) {
  const isUrl = type === 'url';
  const title = isUrl ? 'Paste Product URL' : 'Describe Your Item';
  const label = isUrl ? 'Enter the product URL:' : 'Describe your item (e.g. black leather jacket):';

  useEffect(() => {
    if (inputRef.current) inputRef.current.focus();
  }, [inputRef]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 9999,
      }}
    >
      <div onClick={(e) => e.stopPropagation()} style={{
        width: '320px',
        border: 'none',
        boxShadow: '2px 2px 8px rgba(0,0,0,0.5)',
        borderRadius: '6px 6px 4px 4px',
        overflow: 'hidden',
      }}>
        {/* Title bar */}
        <div style={{
          background: 'linear-gradient(180deg, #0A246A 0%, #3A6EA5 8%, #4A86C8 40%, #3A6EA5 88%, #0A246A 100%)',
          padding: '3px 4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderRadius: '4px 4px 0 0',
        }}>
          <span style={{ color: '#fff', fontWeight: 'bold', fontFamily: 'Tahoma, sans-serif', fontSize: '12px', textShadow: '1px 1px 1px rgba(0,0,0,0.4)' }}>
            {title}
          </span>
          <button onClick={onClose} style={{
            width: '21px', height: '21px', border: 'none', borderRadius: '3px',
            background: 'linear-gradient(180deg, #E08356 0%, #C0513C 100%)',
            color: '#fff', fontSize: '13px', lineHeight: '13px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}><IconClose size={10} /></button>
        </div>

        {/* Content */}
        <div style={{ background: '#ECE9D8', padding: '16px', fontFamily: 'Tahoma, sans-serif', fontSize: '12px' }}>
          <label style={{ display: 'block', marginBottom: '6px', color: '#000' }}>{label}</label>
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') onSubmit(); }}
            style={{
              width: '100%', boxSizing: 'border-box', padding: '4px 6px',
              border: '1px solid #ccc', background: '#fff', fontFamily: 'Tahoma, sans-serif',
              fontSize: '12px', outline: 'none',
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px', marginTop: '14px' }}>
            <button onClick={onSubmit} style={{
              padding: '4px 20px', fontFamily: 'Tahoma, sans-serif', fontSize: '12px',
              background: '#ECE9D8', border: '1px solid #ccc', borderRadius: '3px',
              cursor: 'pointer',
              boxShadow: 'none',
            }}>OK</button>
            <button onClick={onClose} style={{
              padding: '4px 20px', fontFamily: 'Tahoma, sans-serif', fontSize: '12px',
              background: '#ECE9D8', border: '1px solid #ccc', borderRadius: '3px',
              cursor: 'pointer',
              boxShadow: 'none',
            }}>Cancel</button>
          </div>
        </div>

        {/* Bottom chrome */}
        <div style={{ height: '1px', background: '#ccc' }} />
      </div>
    </div>
  );
}

function StylistPage() {
  const { token } = useAuth();
  const [roastMode, setRoastMode] = useState(() => localStorage.getItem(STORAGE_ROAST) === 'true');
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('boardwalk_dark_mode') === 'true');

  const [city, setCity] = useState(() => localStorage.getItem(STORAGE_CITY) || '');
  const [weather, setWeather] = useState(null);
  const [showCityInput, setShowCityInput] = useState(false);
  const [cityDraft, setCityDraft] = useState('');

  const initialPos = { x: Math.max(0, (window.innerWidth - DEFAULT_W) / 2), y: 60 };
  const [windows, setWindows] = useState(() => [{
    id: 1,
    messages: [INITIAL_MESSAGE],
    conversationId: null,
    pos: initialPos,
    size: { w: DEFAULT_W, h: DEFAULT_H },
    minimized: false,
    maximized: false,
  }]);
  const [nextId, setNextId] = useState(2);
  const [activeWindowId, setActiveWindowId] = useState(1);

  const fetchWeather = useCallback(async (cityName) => {
    try {
      const res = await fetch(`${API_URL}/api/weather?city=${encodeURIComponent(cityName)}`);
      if (!res.ok) return;
      const data = await res.json();
      setWeather(data);
      setCity(data.city || cityName);
      localStorage.setItem(STORAGE_CITY, data.city || cityName);
    } catch {}
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_CITY);
    if (saved) {
      fetchWeather(saved);
      return;
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const res = await fetch(
              `${API_URL}/api/weather/geo?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`,
            );
            if (!res.ok) throw new Error();
            const data = await res.json();
            setWeather(data);
            setCity(data.city);
            localStorage.setItem(STORAGE_CITY, data.city);
          } catch {
            setShowCityInput(true);
          }
        },
        () => setShowCityInput(true),
        { timeout: 5000 },
      );
    } else {
      setShowCityInput(true);
    }
  }, [fetchWeather]);

  const handleCitySubmit = (e) => {
    e.preventDefault();
    const trimmed = cityDraft.trim();
    if (!trimmed) return;
    setShowCityInput(false);
    fetchWeather(trimmed);
  };

  const handleToggleRoast = useCallback(() => {
    const next = !roastMode;
    setRoastMode(next);
    localStorage.setItem(STORAGE_ROAST, String(next));
    if (next) {
      // Add roast mode message to the active window
      setWindows(prev => prev.map(w =>
        w.id === activeWindowId
          ? { ...w, messages: [...w.messages, {
              role: 'assistant',
              content: "Oh you want the REAL talk? Roast Mode activated. I'm still gonna help you look amazing, but I'm not holding back anymore. Let's see what we're working with.",
              timestamp: new Date(),
              products: [],
            }] }
          : w
      ));
    }
  }, [roastMode, activeWindowId]);

  const handleToggleDarkMode = useCallback(() => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem('boardwalk_dark_mode', String(next));
  }, [darkMode]);

  const handleUpdateWindow = useCallback((id, patch) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, ...patch } : w));
  }, []);

  const handleCloseWindow = useCallback((id) => {
    setWindows(prev => {
      const remaining = prev.filter(w => w.id !== id);
      if (remaining.length === 0) {
        window.history.back();
        return prev;
      }
      return remaining;
    });
    setActiveWindowId(prev => {
      // If we closed the active window, activate the last remaining one
      return prev === id ? -1 : prev; // -1 signals we need to pick a new one
    });
  }, []);

  // Fix activeWindowId if it points to a closed window
  useEffect(() => {
    if (!windows.find(w => w.id === activeWindowId) && windows.length > 0) {
      setActiveWindowId(windows[windows.length - 1].id);
    }
  }, [windows, activeWindowId]);

  const handleNewChat = useCallback(() => {
    const lastWin = windows[windows.length - 1];
    const newId = nextId;
    setNextId(n => n + 1);

    const newWin = {
      id: newId,
      messages: [INITIAL_MESSAGE],
      conversationId: null,
      pos: { x: (lastWin?.pos.x || initialPos.x) + 30, y: (lastWin?.pos.y || initialPos.y) + 30 },
      size: { w: DEFAULT_W, h: DEFAULT_H },
      minimized: false,
      maximized: false,
    };
    setWindows(prev => [...prev, newWin]);
    setActiveWindowId(newId);
  }, [windows, nextId, initialPos.x, initialPos.y]);

  const handleLoadConversation = useCallback(async (windowId, conversationId) => {
    try {
      const res = await fetch(`${API_URL}/api/conversations/${conversationId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.conversation) {
        const loadedMessages = data.conversation.messages.map((m) => ({
          role: m.role,
          content: m.content,
          timestamp: m.timestamp,
          products: [],
        }));
        setWindows((prev) =>
          prev.map((w) =>
            w.id === windowId
              ? { ...w, messages: [INITIAL_MESSAGE, ...loadedMessages], conversationId }
              : w
          )
        );
      }
    } catch (err) {
      console.error('Failed to load conversation:', err);
    }
  }, [token]);

  const handleActivateWindow = useCallback((id) => {
    setActiveWindowId(id);
  }, []);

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
        animation: 'page-fade-in 0.5s ease-out',
      }}
    >
      <img
        src={boardwalk}
        alt="Boardwalk"
        style={{
          display: 'block', width: '700px', maxWidth: '85vw',
          margin: '0 auto', paddingTop: '0.5rem',
          pointerEvents: 'none', position: 'relative', zIndex: 1,
        }}
      />

      {weather && (
        <div
          style={{
            position: 'absolute', top: '12px', right: '16px', zIndex: 5,
            background: '#FFFACD', padding: '8px 14px', borderRadius: '3px',
            boxShadow: '2px 3px 8px rgba(0,0,0,0.2), inset 0 0 12px rgba(0,0,0,0.03)',
            borderBottom: '3px solid #e8d88c',
            fontFamily: 'Tahoma, sans-serif', fontSize: '12px', color: '#5a4a2a',
            transform: 'rotate(2deg)', cursor: 'default', userSelect: 'none',
          }}
          title={`${weather.description}, feels like ${weather.feelsLike}\u00B0F`}
        >
          <WeatherIcon condition={weather.condition} size={18} style={{ marginRight: '6px', display: 'inline', verticalAlign: 'middle' }} />
          <strong>{weather.temp}&deg;F</strong>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#8B7355" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: '6px', display: 'inline', verticalAlign: 'middle' }}>
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span style={{ marginLeft: '3px', color: '#8B7355' }}>{weather.city}</span>
        </div>
      )}

      {showCityInput && !weather && (
        <form
          onSubmit={handleCitySubmit}
          style={{
            position: 'absolute', top: '12px', right: '16px', zIndex: 5,
            background: '#ECE9D8', padding: '8px 10px', borderRadius: '3px',
            border: '1px solid #ccc',
            boxShadow: '2px 2px 6px rgba(0,0,0,0.2)',
            display: 'flex', alignItems: 'center', gap: '6px',
            fontFamily: 'Tahoma, sans-serif', fontSize: '11px',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5a4a2a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <input
            type="text"
            placeholder="Your city..."
            value={cityDraft}
            onChange={(e) => setCityDraft(e.target.value)}
            style={{
              width: '120px', padding: '3px 6px', border: '1px solid #ccc',
              borderRadius: '2px', fontSize: '11px', fontFamily: 'Tahoma, sans-serif',
              outline: 'none',
            }}
          />
          <button
            type="submit"
            style={{
              padding: '3px 10px', background: '#ECE9D8', border: '1px solid #ccc',
              borderRadius: '3px', fontSize: '11px', cursor: 'pointer',
              boxShadow: 'none',
            }}
          >
            OK
          </button>
        </form>
      )}

      {windows.map(win => (
        <ChatWindow
          key={win.id}
          win={win}
          isActive={win.id === activeWindowId}
          onUpdate={handleUpdateWindow}
          onClose={handleCloseWindow}
          onNewChat={handleNewChat}
          onActivate={handleActivateWindow}
          token={token}
          city={city}
          weather={weather}
          roastMode={roastMode}
          darkMode={darkMode}
          onToggleRoast={handleToggleRoast}
          onToggleDarkMode={handleToggleDarkMode}
          onLoadConversation={handleLoadConversation}
        />
      ))}
    </main>
  );
}

export default StylistPage;
