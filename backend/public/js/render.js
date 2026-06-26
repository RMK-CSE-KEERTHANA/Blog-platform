// render.js — pure helper functions that build HTML strings / DOM nodes.
// No event wiring or app state lives here; app.js owns that.

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDate(dateStr, withTime = false) {
  const opts = { year: 'numeric', month: 'short', day: 'numeric' };
  if (withTime) {
    opts.hour = '2-digit';
    opts.minute = '2-digit';
  }
  return new Date(dateStr).toLocaleDateString('en-US', opts);
}

function renderTags(tags) {
  if (!tags || tags.length === 0) return '';
  return tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('');
}

function renderPostCard(post) {
  const excerptSource = post.excerpt || post.content || '';
  const excerpt = excerptSource.substring(0, 200) + (excerptSource.length >= 200 ? '…' : '');
  const authorName = post.author && post.author.username ? post.author.username : 'unknown';
  const commentCount = post.commentCount || 0;

  return `
    <article>
      <div class="meta">${formatDate(post.createdAt)} · by ${escapeHtml(authorName)}</div>
      <h2 class="post-card-heading">
        <a href="#/posts/${post._id}" class="post-title-link" data-link>${escapeHtml(post.title)}</a>
      </h2>
      <p class="post-excerpt">${escapeHtml(excerpt)}</p>
      <div class="post-card-footer">
        <div>${renderTags(post.tags)}</div>
        <a href="#/posts/${post._id}" class="comment-link" data-link>
          ${commentCount} comment${commentCount === 1 ? '' : 's'} →
        </a>
      </div>
    </article>
    <hr class="rule post-card-divider" />
  `;
}

function renderComment(comment, currentUserId) {
  const authorName = comment.author && comment.author.username ? comment.author.username : 'unknown';
  const isOwner = currentUserId && comment.author && comment.author._id === currentUserId;

  return `
    <li data-comment-id="${comment._id}">
      <div class="comment-head">
        <span class="comment-author">${escapeHtml(authorName)}</span>
        <span class="meta">${formatDate(comment.createdAt, true)}</span>
      </div>
      <div class="comment-display">
        <p class="comment-body">${escapeHtml(comment.content)}</p>
        ${
          isOwner
            ? `<div class="comment-actions">
                <button class="link-btn edit" data-action="edit-comment" data-id="${comment._id}">Edit</button>
                <button class="link-btn delete" data-action="delete-comment" data-id="${comment._id}">Delete</button>
              </div>`
            : ''
        }
      </div>
      <div class="comment-edit-form hidden">
        <div class="field">
          <textarea rows="2">${escapeHtml(comment.content)}</textarea>
        </div>
        <div class="form-actions">
          <button class="btn btn-primary" data-action="save-comment" data-id="${comment._id}">Save</button>
          <button class="btn btn-secondary" data-action="cancel-edit-comment" data-id="${comment._id}">Cancel</button>
        </div>
      </div>
    </li>
  `;
}
