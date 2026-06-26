import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  fetchComments,
  createComment,
  updateComment,
  deleteComment,
} from '../services/commentService';

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const CommentSection = ({ postId }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

  const loadComments = async () => {
    try {
      const data = await fetchComments(postId);
      setComments(data.comments);
    } catch (err) {
      setError('Could not load comments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const data = await createComment(postId, newComment.trim());
      setComments((prev) => [data.comment, ...prev]);
      setNewComment('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post comment.');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (comment) => {
    setEditingId(comment._id);
    setEditText(comment.content);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  const saveEdit = async (commentId) => {
    if (!editText.trim()) return;
    try {
      const data = await updateComment(commentId, editText.trim());
      setComments((prev) => prev.map((c) => (c._id === commentId ? data.comment : c)));
      cancelEdit();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update comment.');
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete comment.');
    }
  };

  return (
    <section style={{ marginTop: '40px' }}>
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', marginBottom: '20px' }}>
        {comments.length} Comment{comments.length === 1 ? '' : 's'}
      </h3>

      {error && <div className="banner-error">{error}</div>}

      {user ? (
        <form onSubmit={handleSubmit} style={{ marginBottom: '32px' }}>
          <div className="field">
            <label htmlFor="comment">Add a comment</label>
            <textarea
              id="comment"
              rows={3}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your thoughts…"
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Posting…' : 'Post comment'}
          </button>
        </form>
      ) : (
        <p className="meta" style={{ marginBottom: '32px' }}>
          Log in to join the discussion.
        </p>
      )}

      {loading ? (
        <p className="meta">Loading comments…</p>
      ) : comments.length === 0 ? (
        <p style={{ color: 'var(--color-ink-soft)' }}>No comments yet. Be the first to share your thoughts.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {comments.map((comment) => (
            <li key={comment._id} style={{ padding: '16px 0', borderBottom: '1px solid var(--color-border)' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginBottom: '6px',
                }}
              >
                <span style={{ fontWeight: 600, fontSize: '14px' }}>{comment.author?.username || 'unknown'}</span>
                <span className="meta">{formatDate(comment.createdAt)}</span>
              </div>

              {editingId === comment._id ? (
                <div>
                  <div className="field">
                    <textarea rows={2} value={editText} onChange={(e) => setEditText(e.target.value)} />
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => saveEdit(comment._id)} className="btn btn-primary">
                      Save
                    </button>
                    <button onClick={cancelEdit} className="btn btn-secondary">
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p style={{ margin: '0 0 8px', color: 'var(--color-ink)' }}>{comment.content}</p>
                  {user && user.id === comment.author?._id && (
                    <div style={{ display: 'flex', gap: '14px' }}>
                      <button
                        onClick={() => startEdit(comment)}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          fontSize: '13px',
                          color: 'var(--color-pine)',
                          fontWeight: 600,
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(comment._id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          fontSize: '13px',
                          color: 'var(--color-danger)',
                          fontWeight: 600,
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default CommentSection;
