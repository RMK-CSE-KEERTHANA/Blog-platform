import { Link } from 'react-router-dom';

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const PostCard = ({ post }) => {
  return (
    <article style={{ padding: '28px 0' }}>
      <div className="meta" style={{ marginBottom: '8px' }}>
        {formatDate(post.createdAt)} · by {post.author?.username || 'unknown'}
      </div>

      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', margin: '0 0 10px', fontWeight: 600 }}>
        <Link to={`/posts/${post._id}`} className="ink-underline" style={{ color: 'var(--color-ink)' }}>
          {post.title}
        </Link>
      </h2>

      <p style={{ color: 'var(--color-ink-soft)', margin: '0 0 12px', fontSize: '15.5px' }}>
        {post.excerpt || post.content?.substring(0, 200)}
        {(post.excerpt || post.content || '').length >= 200 ? '…' : ''}
      </p>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          {(post.tags || []).map((tag) => (
            <span className="tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
        <Link to={`/posts/${post._id}`} className="meta" style={{ color: 'var(--color-pine)' }}>
          {post.commentCount || 0} comment{post.commentCount === 1 ? '' : 's'} →
        </Link>
      </div>
    </article>
  );
};

export default PostCard;
