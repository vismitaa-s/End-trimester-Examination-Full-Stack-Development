import apiClient from './client';

export async function searchPlatform(q, type = 'all') {
  const { data } = await apiClient.get('/search', {
    params: { q, type },
  });
  return data.data;
}
