// app.js — hash-based router + view controller + event wiring.

const views = {
  home: document.getElementById('view-home'),
  login: document.getElementById('view-login'),
  register: document.getElementById('view-register'),
  post: document.getElementById('view-post'),
  postForm: document.getElementById('view-post-form'),
  notFound: document.getElementById('view-not-found'),
};

function showView(name) {
  Object.values(views).forEach((el) => el.classList.add('hidden'));
  views[name].classList.remove('hidden');
  window.scrollTo(0, 0);
}

function renderNav() {
  const navLinks = document.getElementById('nav-links');
  if (auth.isLoggedIn()) {
    navLinks.innerHTML = `
      <a href="#/posts/new" class="btn btn-secondary" data-link>Write a post</a>
      <span class="meta">${escapeHtml(auth.user.username)}</span>
      <button id="logout-btn" class="btn btn-secondary">Log out</button>
    `;
    document.getElementById('logout-btn').addEventListener('click', () => {
      auth.logout();
      renderNav();
      navigate('/');
    });
  } else {
    navLinks.innerHTML = `
      <a href="#/login" class="nav-link" data-link>Log in</a>
      <a href="#/register" class="btn btn-primary" data-link>Sign up</a>
    `;
  }
}

// ----- Router -----
// Routes are matched against window.location.hash, e.g. "#/posts/abc123"
function navigate(path) {
  window.location.hash = `#${path}`;
}

function parseHash() {
  const hash = window.location.hash || '#/';
  return hash.slice(1) || '/';
}

async function router() {
  const path = parseHash();

  if (path === '/') {
    showView('home');
    await loadHomeView();
  } else if (path === '/login') {
    showView('login');
  } else if (path === '/register') {
    showView('register');
  } else if (path === '/posts/new') {
    if (!auth.isLoggedIn()) {
      navigate('/login');
      return;
    }
    showView('postForm');
    setupPostForm(null);
  } else if (/^\/posts\/[^/]+\/edit$/.test(path)) {
    if (!auth.isLoggedIn()) {
      navigate('/login');
      return;
    }
    const id = path.split('/')[2];
    showView('postForm');
    await setupPostForm(id);
  } else if (/^\/posts\/[^/]+$/.test(path)) {
    const id = path.split('/')[2];
    showView('post');
    await loadPostDetail(id);
  } else {
    showView('notFound');
  }
}

window.addEventListener('hashchange', router);

// Delegate clicks on any [data-link] anchor to the router (works even for
// dynamically-rendered content like post cards and "Back to posts" links).
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-link]');
  if (link && link.tagName === 'A') {
    // default hash navigation already works since href="#/...";
    // nothing extra needed, but this keeps a single place to extend later.
  }
});

// ===================== HOME VIEW =====================

let homeState = { page: 1, pages: 1, search: '' };

async function loadHomeView(page = 1, search = homeState.search) {
  const listEl = document.getElementById('post-list');
  const errorEl = document.getElementById('home-error');
  const paginationEl = document.getElementById('pagination');

  errorEl.classList.add('hidden');
  listEl.innerHTML = '<p class="meta">Loading posts…</p>';
  paginationEl.classList.add('hidden');

  try {
    const data = await api.getPosts({ page, search });
    homeState = { page: data.pagination.page, pages: data.pagination.pages, search };

    if (data.posts.length === 0) {
      listEl.innerHTML = `<p>No posts found. ${search ? 'Try a different search.' : 'Be the first to write one!'}</p>`;
    } else {
      listEl.innerHTML = data.posts.map(renderPostCard).join('');
    }

    if (data.pagination.pages > 1) {
      paginationEl.classList.remove('hidden');
      document.getElementById('page-indicator').textContent = `Page ${data.pagination.page} of ${data.pagination.pages}`;
      document.getElementById('prev-page').disabled = data.pagination.page <= 1;
      document.getElementById('next-page').disabled = data.pagination.page >= data.pagination.pages;
    }
  } catch (err) {
    errorEl.textContent = err.message || 'Could not load posts.';
    errorEl.classList.remove('hidden');
    listEl.innerHTML = '';
  }
}

document.getElementById('search-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const term = document.getElementById('search-input').value.trim();
  loadHomeView(1, term);
});

document.getElementById('prev-page').addEventListener('click', () => {
  if (homeState.page > 1) loadHomeView(homeState.page - 1, homeState.search);
});

document.getElementById('next-page').addEventListener('click', () => {
  if (homeState.page < homeState.pages) loadHomeView(homeState.page + 1, homeState.search);
});

// ===================== LOGIN VIEW =====================

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errorEl = document.getElementById('login-error');
  errorEl.classList.add('hidden');

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  try {
    await auth.login(email, password);
    renderNav();
    document.getElementById('login-form').reset();
    navigate('/');
  } catch (err) {
    errorEl.textContent = err.message || 'Login failed. Please try again.';
    errorEl.classList.remove('hidden');
  }
});

// ===================== REGISTER VIEW =====================

document.getElementById('register-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errorEl = document.getElementById('register-error');
  errorEl.classList.add('hidden');

  const username = document.getElementById('register-username').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;

  if (password.length < 6) {
    errorEl.textContent = 'Password must be at least 6 characters.';
    errorEl.classList.remove('hidden');
    return;
  }

  try {
    await auth.register(username, email, password);
    renderNav();
    document.getElementById('register-form').reset();
    navigate('/');
  } catch (err) {
    errorEl.textContent = err.message || 'Registration failed. Please try again.';
    errorEl.classList.remove('hidden');
  }
});

// ===================== POST DETAIL VIEW =====================

let currentPostId = null;

async function loadPostDetail(id) {
  currentPostId = id;
  const contentEl = document.getElementById('post-detail-content');
  const errorEl = document.getElementById('post-detail-error');
  errorEl.classList.add('hidden');
  contentEl.innerHTML = '<p class="meta">Loading…</p>';

  try {
    const data = await api.getPost(id);
    const post = data.post;
    const isOwner = auth.isLoggedIn() && post.author && post.author._id === auth.user.id;

    contentEl.innerHTML = `
      <a href="#/" class="back-link" data-link style="display:none"></a>
      <h1 class="post-detail-title">${escapeHtml(post.title)}</h1>
      <div class="post-detail-meta-row">
        <div class="meta">By ${escapeHtml(post.author?.username || 'unknown')} · ${formatDate(post.createdAt)}</div>
        ${
          isOwner
            ? `<div class="post-detail-actions">
                <a href="#/posts/${post._id}/edit" class="btn btn-secondary" data-link>Edit</a>
                <button class="btn btn-danger" id="delete-post-btn">Delete</button>
              </div>`
            : ''
        }
      </div>
      ${post.tags && post.tags.length ? `<div class="post-detail-tags">${renderTags(post.tags)}</div>` : ''}
      <div class="post-detail-body">${escapeHtml(post.content)}</div>
    `;

    if (isOwner) {
      document.getElementById('delete-post-btn').addEventListener('click', () => handleDeletePost(post._id));
    }

    setupCommentSection(post._id);
  } catch (err) {
    errorEl.textContent = err.message || 'Post not found.';
    errorEl.classList.remove('hidden');
    contentEl.innerHTML = '';
  }
}

async function handleDeletePost(id) {
  if (!window.confirm('Are you sure you want to delete this post? This cannot be undone.')) return;
  try {
    await api.deletePost(id);
    navigate('/');
  } catch (err) {
    const errorEl = document.getElementById('post-detail-error');
    errorEl.textContent = err.message || 'Failed to delete post.';
    errorEl.classList.remove('hidden');
  }
}

// ----- Comments -----

async function setupCommentSection(postId) {
  const commentFormWrap = document.getElementById('comment-form-wrap');
  const loginPrompt = document.getElementById('comment-login-prompt');
  const errorEl = document.getElementById('comment-error');
  const listEl = document.getElementById('comment-list');
  errorEl.classList.add('hidden');

  if (auth.isLoggedIn()) {
    commentFormWrap.classList.remove('hidden');
    loginPrompt.classList.add('hidden');
  } else {
    commentFormWrap.classList.add('hidden');
    loginPrompt.classList.remove('hidden');
  }

  listEl.innerHTML = '<li><p class="meta">Loading comments…</p></li>';

  try {
    const data = await api.getComments(postId);
    renderCommentList(data.comments);
  } catch (err) {
    errorEl.textContent = err.message || 'Could not load comments.';
    errorEl.classList.remove('hidden');
    listEl.innerHTML = '';
  }
}

function renderCommentList(comments) {
  const listEl = document.getElementById('comment-list');
  const heading = document.getElementById('comment-count-heading');
  heading.textContent = `${comments.length} Comment${comments.length === 1 ? '' : 's'}`;

  if (comments.length === 0) {
    listEl.innerHTML = '<li style="border-bottom:none;padding-top:0;"><p>No comments yet. Be the first to share your thoughts.</p></li>';
    return;
  }

  const currentUserId = auth.isLoggedIn() ? auth.user.id : null;
  listEl.innerHTML = comments.map((c) => renderComment(c, currentUserId)).join('');
}

document.getElementById('comment-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errorEl = document.getElementById('comment-error');
  errorEl.classList.add('hidden');
  const input = document.getElementById('comment-input');
  const content = input.value.trim();
  if (!content) return;

  try {
    await api.createComment(currentPostId, content);
    input.value = '';
    const data = await api.getComments(currentPostId);
    renderCommentList(data.comments);
  } catch (err) {
    errorEl.textContent = err.message || 'Failed to post comment.';
    errorEl.classList.remove('hidden');
  }
});

// Delegated events for comment edit/delete/save/cancel (list is re-rendered often)
document.getElementById('comment-list').addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;
  const id = btn.dataset.id;
  const li = btn.closest('li[data-comment-id]');
  const errorEl = document.getElementById('comment-error');
  errorEl.classList.add('hidden');

  if (action === 'edit-comment') {
    li.querySelector('.comment-display').classList.add('hidden');
    li.querySelector('.comment-edit-form').classList.remove('hidden');
  } else if (action === 'cancel-edit-comment') {
    li.querySelector('.comment-display').classList.remove('hidden');
    li.querySelector('.comment-edit-form').classList.add('hidden');
  } else if (action === 'save-comment') {
    const textarea = li.querySelector('.comment-edit-form textarea');
    const newContent = textarea.value.trim();
    if (!newContent) return;
    try {
      await api.updateComment(id, newContent);
      const data = await api.getComments(currentPostId);
      renderCommentList(data.comments);
    } catch (err) {
      errorEl.textContent = err.message || 'Failed to update comment.';
      errorEl.classList.remove('hidden');
    }
  } else if (action === 'delete-comment') {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await api.deleteComment(id);
      const data = await api.getComments(currentPostId);
      renderCommentList(data.comments);
    } catch (err) {
      errorEl.textContent = err.message || 'Failed to delete comment.';
      errorEl.classList.remove('hidden');
    }
  }
});

// ===================== POST FORM VIEW (create/edit) =====================

let editingPostId = null;

async function setupPostForm(postId) {
  editingPostId = postId;
  const titleEl = document.getElementById('post-form-title');
  const submitBtn = document.getElementById('post-form-submit');
  const errorEl = document.getElementById('post-form-error');
  const form = document.getElementById('post-form');

  errorEl.classList.add('hidden');
  form.reset();

  if (postId) {
    titleEl.textContent = 'Edit post';
    submitBtn.textContent = 'Save changes';
    try {
      const data = await api.getPost(postId);
      const post = data.post;

      if (!(auth.isLoggedIn() && post.author && post.author._id === auth.user.id)) {
        errorEl.textContent = 'You are not authorized to edit this post.';
        errorEl.classList.remove('hidden');
        form.classList.add('hidden');
        return;
      }
      form.classList.remove('hidden');

      document.getElementById('post-title').value = post.title;
      document.getElementById('post-tags').value = (post.tags || []).join(', ');
      document.getElementById('post-content').value = post.content;
    } catch (err) {
      errorEl.textContent = err.message || 'Could not load post.';
      errorEl.classList.remove('hidden');
      form.classList.add('hidden');
    }
  } else {
    titleEl.textContent = 'Write a new post';
    submitBtn.textContent = 'Publish post';
    form.classList.remove('hidden');
  }
}

document.getElementById('post-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errorEl = document.getElementById('post-form-error');
  errorEl.classList.add('hidden');

  const title = document.getElementById('post-title').value.trim();
  const content = document.getElementById('post-content').value.trim();
  const tagsRaw = document.getElementById('post-tags').value;

  if (!title || !content) {
    errorEl.textContent = 'Title and content are required.';
    errorEl.classList.remove('hidden');
    return;
  }

  const payload = {
    title,
    content,
    tags: tagsRaw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
  };

  try {
    let data;
    if (editingPostId) {
      data = await api.updatePost(editingPostId, payload);
    } else {
      data = await api.createPost(payload);
    }
    navigate(`/posts/${data.post._id}`);
  } catch (err) {
    errorEl.textContent = err.message || 'Failed to save post.';
    errorEl.classList.remove('hidden');
  }
});

document.getElementById('post-form-cancel').addEventListener('click', () => {
  window.history.back();
});

// ===================== BOOTSTRAP =====================

(async function bootstrap() {
  await auth.init();
  renderNav();
  await router();
})();
