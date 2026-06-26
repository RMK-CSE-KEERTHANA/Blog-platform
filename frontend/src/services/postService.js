import api from './api';

export const fetchPosts = async ({ page = 1, limit = 10, search = '' } = {}) => {
  const res = await api.get('/posts', { params: { page, limit, search } });
  return res.data;
};

export const fetchPostById = async (id) => {
  const res = await api.get(`/posts/${id}`);
  return res.data;
};

export const createPost = async (data) => {
  const res = await api.post('/posts', data);
  return res.data;
};

export const updatePost = async (id, data) => {
  const res = await api.put(`/posts/${id}`, data);
  return res.data;
};

export const deletePost = async (id) => {
  const res = await api.delete(`/posts/${id}`);
  return res.data;
};
