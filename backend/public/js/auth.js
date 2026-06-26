// auth.js — manages current-user state in memory + localStorage.

const auth = {
  user: null, // { id, username, email, bio, createdAt } | null
  ready: false, // becomes true once we've checked localStorage/me endpoint

  async init() {
    const token = localStorage.getItem('token');
    if (!token) {
      this.ready = true;
      return;
    }
    try {
      const data = await api.getMe();
      this.user = data.user;
    } catch (_) {
      // token invalid/expired — apiRequest already cleared storage on 401
      this.user = null;
    } finally {
      this.ready = true;
    }
  },

  async login(email, password) {
    const data = await api.login({ email, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    this.user = data.user;
    return data.user;
  },

  async register(username, email, password) {
    const data = await api.register({ username, email, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    this.user = data.user;
    return data.user;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.user = null;
  },

  isLoggedIn() {
    return Boolean(this.user);
  },
};
