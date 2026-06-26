import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchPostById, createPost, updatePost } from '../services/postService';

const PostFormPage = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState({ title: '', content: '', tags: '' });
  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditMode) return;

    const load = async () => {
      try {
        const data = await fetchPostById(id);
        const post = data.post;

        if (user && post.author && user.id !== post.author._id) {
          setError('You are not authorized to edit this post.');
          return;
        }

        setForm({
          title: post.title,
          content: post.content,
          tags: (post.tags || []).join(', '),
        });
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load post.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEditMode, user]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim() || !form.content.trim()) {
      setError('Title and content are required.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      content: form.content.trim(),
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    setSubmitting(true);
    try {
      if (isEditMode) {
        const data = await updatePost(id, payload);
        navigate(`/posts/${data.post._id}`);
      } else {
        const data = await createPost(payload);
        navigate(`/posts/${data.post._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save post.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="container" style={{ padding: '60px 0' }}>Loading…</div>;
  }

  return (
    <div className="container" style={{ maxWidth: '680px', paddingTop: '40px', paddingBottom: '80px' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', marginBottom: '24px' }}>
        {isEditMode ? 'Edit post' : 'Write a new post'}
      </h1>

      {error && <div className="banner-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input id="title" name="title" type="text" value={form.title} onChange={handleChange} required />
        </div>

        <div className="field">
          <label htmlFor="tags">Tags (comma separated)</label>
          <input
            id="tags"
            name="tags"
            type="text"
            placeholder="react, javascript, tutorial"
            value={form.tags}
            onChange={handleChange}
          />
        </div>

        <div className="field">
          <label htmlFor="content">Content</label>
          <textarea id="content" name="content" rows={14} value={form.content} onChange={handleChange} required />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving…' : isEditMode ? 'Save changes' : 'Publish post'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostFormPage;
