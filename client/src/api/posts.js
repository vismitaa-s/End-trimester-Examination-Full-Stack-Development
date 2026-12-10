import apiClient from './client';

export async function fetchPosts(params = {}) {
  const { data } = await apiClient.get('/posts', { params });
  return data.data;
}

export async function fetchPostById(id) {
  const { data } = await apiClient.get(`/posts/${id}`);
  return data.data;
}

export async function createPost(payload) {
  const { data } = await apiClient.post('/posts', payload);
  return data.data;
}

export async function updatePost(id, payload) {
  const { data } = await apiClient.put(`/posts/${id}`, payload);
  return data.data;
}

export async function deletePost(id) {
  const { data } = await apiClient.delete(`/posts/${id}`);
  return data.data;
}

export async function votePost(id, value) {
  const { data } = await apiClient.post(`/posts/${id}/vote`, { value });
  return data.data;
}

export async function validatePostDraft(draft) {
  const { data } = await apiClient.post('/posts/validate', draft);
  return data.data;
}

export async function fetchSimilarPosts(postId, title, community) {
  const { data } = await apiClient.get(`/posts/${postId || 'new'}/similar`, {
    params: { title, community },
  });
  return data.data;
}

export async function fetchThreadOverview(postId) {
  const { data } = await apiClient.get(`/posts/${postId}/overview`);
  return data.data;
}
