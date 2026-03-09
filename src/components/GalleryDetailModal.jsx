import React, { useState, useEffect, useCallback } from 'react';
import { IconStar } from '../utils/icons';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:9090';

function timeAgo(dateStr) {
  const seconds = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function GalleryDetailModal({ post, onClose, token, onStarUpdate }) {
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchComments = useCallback(async () => {
    try {
      const headers = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(`${API_URL}/api/gallery/${post._id}/comments`, { headers });
      const data = await res.json();
      setComments(data.comments || []);
    } catch (err) {
      console.error('Failed to load comments:', err);
    }
    setLoadingComments(false);
  }, [post._id, token]);

  useEffect(() => { fetchComments(); }, [fetchComments]);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleStar = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/api/gallery/${post._id}/star`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      onStarUpdate(post._id, data.starred, data.starCount);
    } catch (err) {
      console.error('Star failed:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/gallery/${post._id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: text.trim() }),
      });
      const data = await res.json();
      if (data.comment) {
        setComments((prev) => [...prev, data.comment]);
        setText('');
      }
    } catch (err) {
      console.error('Failed to post comment:', err);
    }
    setSubmitting(false);
  };

  const handleDelete = async (commentId) => {
    try {
      await fetch(`${API_URL}/api/gallery/${post._id}/comments/${commentId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (err) {
      console.error('Failed to delete comment:', err);
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: 'page-fade-in 0.15s ease-out',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 550, maxWidth: '95vw', maxHeight: '90vh',
          display: 'flex', flexDirection: 'column',
          background: '#ECE9D8',
          border: '1px solid #ccc',
          borderRadius: '8px 8px 4px 4px',
          boxShadow: '4px 4px 16px rgba(0,0,0,0.4)',
        }}
      >
        {/* Title bar */}
        <div style={{
          background: 'linear-gradient(180deg, #0A246A 0%, #3A6EA5 8%, #4A86C8 40%, #3A6EA5 88%, #0A246A 100%)',
          padding: '4px 8px',
          borderRadius: '6px 6px 0 0',
          display: 'flex', alignItems: 'center',
        }}>
          <span style={{
            color: '#fff', fontSize: 12, fontWeight: 700,
            fontFamily: 'Tahoma, sans-serif',
            flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {post.authorName}'s spread
          </span>
          <button
            onClick={onClose}
            style={{
              width: 20, height: 20,
              background: 'linear-gradient(180deg, #E08040 0%, #C85030 100%)',
              border: '1px solid #fff',
              borderRadius: 3,
              color: '#fff', fontWeight: 700, fontSize: 12,
              cursor: 'pointer', lineHeight: '16px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            X
          </button>
        </div>

        {/* Scrollable content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
          {/* Preview image */}
          {post.previewImage && (
            <img
              src={post.previewImage}
              alt={post.title}
              style={{
                width: '100%', borderRadius: 4,
                border: '1px solid #aaa', marginBottom: 8,
              }}
            />
          )}

          {/* Title + star row */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            marginBottom: 12,
          }}>
            <span style={{
              fontSize: 14, fontWeight: 700, color: '#333',
              fontFamily: 'Tahoma, sans-serif',
            }}>
              {post.title}
            </span>
            <button
              onClick={handleStar}
              style={{
                background: 'none', border: 'none', cursor: token ? 'pointer' : 'default',
                display: 'flex', alignItems: 'center', gap: 4,
                padding: '2px 4px',
                color: post.starred ? '#316AC5' : '#888',
              }}
            >
              <IconStar
                size={18}
                style={{
                  fill: post.starred ? '#FFD700' : 'none',
                  stroke: post.starred ? '#DAA520' : '#888',
                  strokeWidth: 2,
                }}
              />
              <span style={{ fontSize: 13, fontWeight: 600 }}>{post.starCount}</span>
            </button>
          </div>

          {/* Comments section */}
          <div style={{
            borderTop: '1px solid #aaa', paddingTop: 10,
          }}>
            <div style={{
              fontSize: 12, fontWeight: 700, color: '#0A246A',
              fontFamily: 'Tahoma, sans-serif', marginBottom: 8,
            }}>
              Comments ({comments.length})
            </div>

            {loadingComments ? (
              <div style={{ fontSize: 12, color: '#888', padding: '8px 0' }}>Loading comments...</div>
            ) : comments.length === 0 ? (
              <div style={{ fontSize: 12, color: '#888', padding: '8px 0', fontStyle: 'italic' }}>
                No comments yet. Be the first!
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {comments.map((c) => (
                  <div key={c._id} style={{
                    background: '#F5F3EB',
                    border: '1px solid #ccc',
                    borderRadius: 3,
                    padding: '6px 8px',
                    fontSize: 12,
                    fontFamily: 'Tahoma, sans-serif',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                      {c.authorPicture ? (
                        <img
                          src={c.authorPicture}
                          alt=""
                          style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover' }}
                        />
                      ) : (
                        <div style={{
                          width: 24, height: 24, borderRadius: '50%',
                          background: '#3A6EA5', color: '#fff',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 11, fontWeight: 700,
                        }}>
                          {(c.authorName || '?')[0].toUpperCase()}
                        </div>
                      )}
                      <span style={{ fontWeight: 700, color: '#333', flex: 1 }}>{c.authorName}</span>
                      <span style={{ color: '#999', fontSize: 10 }}>{timeAgo(c.createdAt)}</span>
                      {c.isOwn && (
                        <button
                          onClick={() => handleDelete(c._id)}
                          title="Delete comment"
                          style={{
                            background: 'none', border: 'none',
                            color: '#c00', cursor: 'pointer',
                            fontSize: 12, fontWeight: 700,
                            padding: '0 2px', lineHeight: 1,
                          }}
                        >
                          x
                        </button>
                      )}
                    </div>
                    <div style={{ color: '#444', lineHeight: 1.4, paddingLeft: 30 }}>
                      {c.text}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add comment form */}
            {token && (
              <form onSubmit={handleSubmit} style={{ marginTop: 10 }}>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value.slice(0, 500))}
                  placeholder="Add a comment..."
                  rows={3}
                  style={{
                    width: '100%', boxSizing: 'border-box',
                    fontFamily: 'Tahoma, sans-serif', fontSize: 12,
                    border: '1px solid #ccc', borderRadius: 2,
                    padding: '4px 6px', resize: 'vertical',
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                  <span style={{ fontSize: 10, color: '#999' }}>{text.length}/500</span>
                  <button
                    type="submit"
                    disabled={!text.trim() || submitting}
                    style={{
                      fontFamily: 'Tahoma, sans-serif',
                      fontSize: 12, fontWeight: 500,
                      padding: '4px 16px',
                      background: !text.trim() || submitting ? '#ddd' : '#ECE9D8',
                      border: '1px solid #ccc',
                      borderRadius: 0,
                      cursor: !text.trim() || submitting ? 'default' : 'pointer',
                      boxShadow: '1px 1px 0 #fff inset, -1px -1px 0 #808080 inset',
                    }}
                  >
                    {submitting ? 'Posting...' : 'Post'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default GalleryDetailModal;
