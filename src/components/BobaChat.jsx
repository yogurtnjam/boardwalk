import React, { useState, useRef, useEffect, useCallback } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:9090';

const CONDITION_LABELS = {
  Clear: 'sunny', Clouds: 'cloudy', Rain: 'rainy', Drizzle: 'drizzly',
  Thunderstorm: 'stormy', Snow: 'snowy', Mist: 'misty', Fog: 'foggy', Haze: 'hazy',
};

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
    .replace(/\u2014/g, ', ')
    .replace(/\u2013/g, ', ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function ProductCards({ products }) {
  if (!products || products.length === 0) return null;

  return (
    <div className="boba-product-grid">
      {products.map((product, i) => (
        <a
          key={i}
          className="boba-product-card"
          href={product.link || '#'}
          target="_blank"
          rel="noopener noreferrer"
        >
          {product.thumbnail && (
            <img
              className="boba-product-card-img"
              src={product.thumbnail}
              alt={product.title}
            />
          )}
          <div className="boba-product-card-info">
            <div className="boba-product-card-title">{product.title}</div>
            {product.price > 0 && (
              <div className="boba-product-card-price">${product.price.toFixed(2)}</div>
            )}
            {product.source && (
              <div className="boba-product-card-source">{product.source}</div>
            )}
          </div>
        </a>
      ))}
    </div>
  );
}

function BobaChat({ onClose }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! I'm Boba, your personal stylist. What are you looking for today?", products: [] }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [detectedImages, setDetectedImages] = useState([]);
  const [selectedImages, setSelectedImages] = useState(new Set());
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  useEffect(() => {
    const images = [];
    const imgElements = document.querySelectorAll('img[alt]');

    imgElements.forEach(img => {
      const src = img.src || '';
      const alt = img.alt || '';

      if (!src || src.includes('placeholder') || src.includes('icon') || src.includes('logo')) return;
      if (alt.length < 3) return;

      const parent = img.closest('[class*="product"], [class*="group"], [class*="vibe"]');
      if (!parent) return;

      if (images.some(i => i.src === src)) return;

      images.push({ src, alt });
    });

    setDetectedImages(images);
  }, []);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const today = new Date().toDateString();
    if (localStorage.getItem('boardwalk_checkin_date') === today) return;

    const buildGreeting = (weather) => {
      const hour = new Date().getHours();
      const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
      const desc = CONDITION_LABELS[weather.condition] || weather.description;
      return `${greeting}! It's ${Math.round(weather.temp)}\u00B0F and ${desc} in ${weather.city} today. Want me to put something together?`;
    };

    const addCheckin = (weather) => {
      localStorage.setItem('boardwalk_checkin_date', today);
      setMessages(prev => [...prev, { role: 'assistant', content: buildGreeting(weather), products: [] }]);
    };

    const savedCity = localStorage.getItem('boardwalk_city');
    if (savedCity) {
      fetch(`${API_URL}/api/weather?city=${encodeURIComponent(savedCity)}`)
        .then(res => { if (!res.ok) throw new Error(); return res.json(); })
        .then(addCheckin)
        .catch(() => {});
    } else if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetch(`${API_URL}/api/weather/geo?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`)
            .then(res => { if (!res.ok) throw new Error(); return res.json(); })
            .then(addCheckin)
            .catch(() => {});
        },
        () => {},
        { timeout: 5000 },
      );
    }
  }, []);

  const toggleImage = (src) => {
    setSelectedImages(prev => {
      const next = new Set(prev);
      if (next.has(src)) {
        next.delete(src);
      } else {
        next.add(src);
      }
      return next;
    });
  };

  const sendMessage = useCallback(async (text) => {
    if (!text || loading) return;

    const userMessage = { role: 'user', content: text, products: [] };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('prompt', text);
      formData.append('messages', JSON.stringify(
        updatedMessages.map(({ role, content }) => ({ role, content }))
      ));

      const imageUrls = [...selectedImages];
      for (let i = 0; i < imageUrls.length; i++) {
        try {
          const resp = await fetch(imageUrls[i]);
          const blob = await resp.blob();
          const ext = blob.type.split('/')[1] || 'jpg';
          formData.append('images', new File([blob], `product-${i}.${ext}`, { type: blob.type }));
        } catch {
        }
      }

      const jwt = localStorage.getItem('boardwalk_token');
      const response = await fetch(`${API_URL}/api/boba`, {
        method: 'POST',
        body: formData,
        headers: jwt ? { Authorization: `Bearer ${jwt}` } : {},
      });

      if (!response.ok) throw new Error('Failed to get response');

      const data = await response.json();
      const raw = data.response || data.message || 'Hmm, I had trouble thinking of a response!';
      const products = data.products || [];
      setMessages(prev => [...prev, { role: 'assistant', content: stripMarkdown(raw), products }]);
      setSelectedImages(new Set());
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Oops! I couldn't connect right now. Try again in a moment.", products: [] }]);
    } finally {
      setLoading(false);
    }
  }, [loading, messages, selectedImages]);

  const handleSend = useCallback(() => {
    sendMessage(input.trim());
  }, [input, sendMessage]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="boba-chat">
      <div className="boba-chat-header">
        <span className="boba-chat-title">Chat with Boba</span>
        <button onClick={onClose} className="boba-chat-close" aria-label="Close chat">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M4 4L14 14M14 4L4 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="boba-chat-messages">
        {messages.map((msg, i) => (
          <div key={i}>
            <div className={msg.role === 'user' ? 'boba-message-user' : 'boba-message-assistant'}>
              {msg.content.split('\n').map((line, j, arr) => (
                <span key={j}>{line}{j < arr.length - 1 && <br />}</span>
              ))}
            </div>
            {msg.role === 'assistant' && <ProductCards products={msg.products} />}
          </div>
        ))}
        {loading && (
          <div className="boba-message-assistant boba-typing">
            <span></span><span></span><span></span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {detectedImages.length > 0 && (
        <div className="boba-image-suggestions">
          <div className="boba-image-suggestions-label">Attach product images:</div>
          <div className="boba-image-suggestions-strip">
            {detectedImages.map((img, i) => (
              <button
                key={i}
                className={`boba-image-thumb ${selectedImages.has(img.src) ? 'boba-image-thumb-selected' : ''}`}
                onClick={() => toggleImage(img.src)}
                title={img.alt}
              >
                <img src={img.src} alt={img.alt} />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="boba-chat-input-area">
        <input
          ref={inputRef}
          className="boba-input"
          type="text"
          placeholder="Ask Boba anything..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
        />
        <button
          className="boba-send-btn"
          onClick={handleSend}
          disabled={loading || !input.trim()}
          aria-label="Send message"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default BobaChat;
