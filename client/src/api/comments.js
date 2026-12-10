import apiClient from './client';

export async function fetchComments(postId, filter = 'all') {
  const { data } = await apiClient.get(`/posts/${postId}/comments`, {
    params: { filter },
  });
  return data.data;
}

export async function createComment(postId, payload) {
  const { data } = await apiClient.post(`/posts/${postId}/comments`, payload);
  return data.data;
}

export async function updateComment(commentId, payload) {
  const { data } = await apiClient.put(`/comments/${commentId}`, payload);
  return data.data;
}

export async function deleteComment(commentId) {
  const { data } = await apiClient.delete(`/comments/${commentId}`);
  return data.data;
}

export async function voteComment(commentId, value) {
  const { data } = await apiClient.post(`/comments/${commentId}/vote`, { value });
  return data.data;
}
