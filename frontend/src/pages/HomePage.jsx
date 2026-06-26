import { useState, useEffect, useCallback } from 'react';
import { fetchPosts } from '../services/postService';
import PostCard from '../components/PostCard';

const HomePage = () => {
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPosts = useCallback(async (page = 1, searchTerm = '') => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchPosts({ page, search: searchTerm });
      setPosts(data.posts);
      setPagination(data.pagination);
    } catch (err) {
      setError('Could not load posts. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts(1, '');
  }, [loadPosts]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadPosts(1, search);
  };

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '80px' }}>
      <div style={{ marginBottom: '36px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '40px', margin: '0 0 8px', fontWeight: 600 }}>
          Stories worth reading
        </h1>
        <p style={{ color: 'var(--color-ink-soft)', margin: 0 }}>
          Thoughts, tutorials, and ideas from the community.
        </p>
      </div>

      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Search posts…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            flex: 1,
            padding: '10px 14px',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius)',
            fontSize: '15px',
            backgroundColor: 'var(--color-card)',
          }}
        />
        <button type="submit" className="btn btn-secondary">
          Search
        </button>
      </form>

      <hr className="rule" style={{ margin: '0 0 8px' }} />

      {error && <div className="banner-error">{error}</div>}

      {loading ? (
        <p className="meta" style={{ padding: '40px 0' }}>
          Loading posts…
        </p>
      ) : posts.length === 0 ? (
        <p style={{ color: 'var(--color-ink-soft)', padding: '40px 0' }}>
          No posts found. {search ? 'Try a different search.' : 'Be the first to write one!'}
        </p>
      ) : (
        <div>
          {posts.map((post) => (
            <div key={post._id}>
              <PostCard post={post} />
              <hr className="rule" style={{ margin: 0 }} />
            </div>
          ))}
        </div>
      )}

      {pagination.pages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '32px' }}>
          <button
            className="btn btn-secondary"
            disabled={pagination.page <= 1}
            onClick={() => loadPosts(pagination.page - 1, search)}
          >
            ← Previous
          </button>
          <span className="meta" style={{ alignSelf: 'center' }}>
            Page {pagination.page} of {pagination.pages}
          </span>
          <button
            className="btn btn-secondary"
            disabled={pagination.page >= pagination.pages}
            onClick={() => loadPosts(pagination.page + 1, search)}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default HomePage;
