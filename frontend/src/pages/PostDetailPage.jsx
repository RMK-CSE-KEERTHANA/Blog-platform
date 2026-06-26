import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchPostById, deletePost } from '../services/postService';
import CommentSection from '../components/CommentSection';

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const PostDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchPostById(id);
        setPost(data.post);
      } catch (err) {
        setError(err.response?.data?.message || 'Post not found.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post? This cannot be undone.')) return;
    try {
      await deletePost(id);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete post.');
    }
  };

  if (loading) {
    return <div className="container" style={{ padding: '60px 0' }}>Loading…</div>;
  }

  if (error || !post) {
    return (
      <div className="container" style={{ padding: '60px 0' }}>
        <div className="banner-error">{error || 'Post not found.'}</div>
        <Link to="/">← Back to all posts</Link>
      </div>
    );
  }

  const isOwner = user && post.author && user.id === post.author._id;

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '80px', maxWidth: '700px' }}>
      <Link to="/" className="meta" style={{ color: 'var(--color-pine)' }}>
        ← All posts
      </Link>

      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '42px',
          fontWeight: 600,
          margin: '20px 0 12px',
          lineHeight: 1.15,
        }}
      >
        {post.title}
      </h1>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '24px',
        }}
      >
        <div className="meta">
          By {post.author?.username || 'unknown'} · {formatDate(post.createdAt)}
        </div>

        {isOwner && (
          <div style={{ display: 'flex', gap: '8px' }}>
            <Link to={`/posts/${post._id}/edit`} className="btn btn-secondary">
              Edit
            </Link>
            <button onClick={handleDelete} className="btn btn-danger">
              Delete
            </button>
          </div>
        )}
      </div>

      {post.tags && post.tags.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          {post.tags.map((tag) => (
            <span className="tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
      )}

      <div
        style={{
          fontSize: '17px',
          lineHeight: 1.75,
          color: 'var(--color-ink)',
          whiteSpace: 'pre-wrap',
        }}
      >
        {post.content}
      </div>

      <hr className="rule" />

      <CommentSection postId={post._id} />
    </div>
  );
};

export default PostDetailPage;
