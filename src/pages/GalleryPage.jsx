import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { cork } from '../images';
import { IconStar, IconChat } from '../utils/icons';
import GalleryDetailModal from '../components/GalleryDetailModal';
import publicGalleryImg from '../../Images/public-gallery.png';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:9090';
const FONT = "'Proxima Nova', system-ui, -apple-system, 'Segoe UI', sans-serif";

const xpBtnStyle = (active) => ({
  fontFamily: 'Tahoma, sans-serif',
  fontSize: 12,
  fontWeight: active ? 700 : 500,
  padding: '6px 16px',
  color: active ? '#fff' : '#000',
  background: active ? '#316AC5' : '#ECE9D8',
  border: '1px solid #ccc',
  borderRadius: 0,
  cursor: 'pointer',
  boxShadow: active
    ? 'inset 1px 1px 2px rgba(0,0,0,0.3)'
    : '1px 1px 0 #fff inset, -1px -1px 0 #808080 inset',
});

function GalleryCard({ post, onStar, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex', flexDirection: 'column',
        width: 260, cursor: 'pointer',
      }}
    >
      {/* Title bar */}
      <div style={{
        background: 'linear-gradient(180deg, #0A246A 0%, #3A6EA5 8%, #4A86C8 40%, #3A6EA5 88%, #0A246A 100%)',
        padding: '3px 6px',
        borderRadius: '6px 6px 0 0',
        display: 'flex', alignItems: 'center', gap: 4,
      }}>
        <span style={{
          color: '#fff', fontSize: 11, fontWeight: 700,
          fontFamily: 'Tahoma, sans-serif',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1,
        }}>
          {post.authorName}'s spread
        </span>
      </div>

      {/* Preview image */}
      <div style={{
        background: '#fff',
        borderLeft: '1px solid #ccc', borderRight: '1px solid #ccc',
        overflow: 'hidden',
        minHeight: 160,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {post.previewImage ? (
          <img
            src={post.previewImage}
            alt={post.title}
            style={{ width: '100%', display: 'block', objectFit: 'cover' }}
          />
        ) : (
          <div style={{ padding: 20, color: '#aaa', fontSize: 13, fontStyle: 'italic' }}>No preview</div>
        )}
      </div>

      {/* Footer */}
      <div style={{
        background: '#ECE9D8',
        border: '1px solid #ccc', borderTop: 'none',
        borderRadius: '0 0 4px 4px',
        padding: '8px 10px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 8,
      }}>
        <span style={{
          fontSize: 12, fontWeight: 600, color: '#333',
          fontFamily: 'Tahoma, sans-serif',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          flex: 1,
        }}>
          {post.title}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            display: 'flex', alignItems: 'center', gap: 3,
            color: '#888', fontSize: 12, fontWeight: 600,
          }}>
            <IconChat size={14} style={{ stroke: '#888', strokeWidth: 2 }} />
            {post.commentCount || 0}
          </span>
          <button
            onClick={(e) => { e.stopPropagation(); onStar(post._id); }}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 4,
              padding: '2px 4px',
              color: post.starred ? '#316AC5' : '#888',
            }}
          >
            <IconStar
              size={16}
              style={{
                fill: post.starred ? '#FFD700' : 'none',
                stroke: post.starred ? '#DAA520' : '#888',
                strokeWidth: 2,
              }}
            />
            <span style={{ fontSize: 12, fontWeight: 600 }}>{post.starCount}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function GalleryPage() {
  const { token } = useAuth();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sort, setSort] = useState('stars');
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState(null);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const headers = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(`${API_URL}/api/gallery?page=${page}&sort=${sort}`, { headers });
      const data = await res.json();
      setPosts(data.posts || []);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error('Failed to fetch gallery:', err);
    }
    setLoading(false);
  }, [page, sort, token]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleStar = async (postId) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/api/gallery/${postId}/star`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId ? { ...p, starred: data.starred, starCount: data.starCount } : p
        )
      );
    } catch (err) {
      console.error('Star failed:', err);
    }
  };

  return (
    <main style={{
      backgroundImage: `url(${cork})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
      minHeight: '100vh',
      paddingTop: 10,
      paddingBottom: 40,
      fontFamily: FONT,
      animation: 'page-fade-in 0.5s ease-out',
    }}>
      {/* Header */}
      <div style={{
        textAlign: 'center',
        marginBottom: 24,
        animation: 'page-slide-up 0.5s ease-out',
      }}>
        <img
          src={publicGalleryImg}
          alt="Public Gallery"
          style={{
            display: 'block',
            margin: '0 auto 4px',
            width: '850px',
            maxWidth: '92vw',
            objectFit: 'contain',
            pointerEvents: 'none',
            animation: 'page-slide-up 0.6s ease-out',
          }}
        />

        {/* Sort toggle */}
        <div style={{ display: 'inline-flex', gap: 0 }}>
          <button
            onClick={() => { setSort('stars'); setPage(1); }}
            style={xpBtnStyle(sort === 'stars')}
          >
            Most Starred
          </button>
          <button
            onClick={() => { setSort('recent'); setPage(1); }}
            style={{ ...xpBtnStyle(sort === 'recent'), marginLeft: -1 }}
          >
            Newest
          </button>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <div style={{
            width: 28, height: 28, margin: '0 auto 12px',
            border: '2.5px solid #ccc', borderTopColor: '#3A6EA5',
            borderRadius: '50%', animation: 'spin 1s linear infinite',
          }} />
          <div style={{ fontSize: 13, color: '#666' }}>Loading gallery...</div>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : posts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 40, color: '#888', fontSize: 14 }}>
          No posts yet. Be the first to publish your planner spread!
        </div>
      ) : (
        <>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 20,
            justifyContent: 'center',
            padding: '0 20px',
            animation: 'page-slide-up 0.5s ease-out',
          }}>
            {posts.map((post) => (
              <GalleryCard key={post._id} post={post} onStar={handleStar} onClick={() => setSelectedPost(post)} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{
              display: 'flex', justifyContent: 'center', gap: 8,
              marginTop: 24,
            }}>
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                style={{
                  ...xpBtnStyle(false),
                  opacity: page <= 1 ? 0.5 : 1,
                  cursor: page <= 1 ? 'default' : 'pointer',
                }}
              >
                Prev
              </button>
              <span style={{
                fontSize: 12, color: '#555', padding: '6px 12px',
                fontFamily: 'Tahoma, sans-serif',
              }}>
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                style={{
                  ...xpBtnStyle(false),
                  opacity: page >= totalPages ? 0.5 : 1,
                  cursor: page >= totalPages ? 'default' : 'pointer',
                }}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
      {selectedPost && (
        <GalleryDetailModal
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
          token={token}
          onStarUpdate={(postId, starred, starCount) => {
            setPosts((prev) =>
              prev.map((p) => p._id === postId ? { ...p, starred, starCount } : p)
            );
            setSelectedPost((prev) => prev && prev._id === postId ? { ...prev, starred, starCount } : prev);
          }}
        />
      )}
    </main>
  );
}

export default GalleryPage;
