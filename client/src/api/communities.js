import apiClient from './client';

export async function fetchCommunities() {
  const { data } = await apiClient.get('/communities');
  return data.data;
}

export async function fetchCommunityByName(name) {
  const { data } = await apiClient.get(`/communities/${name}`);
  return data.data;
}

export async function createCommunity(payload) {
  const { data } = await apiClient.post('/communities', payload);
  return data.data;
}

export async function toggleJoinCommunity(name) {
  const { data } = await apiClient.post(`/communities/${name}/join`);
  return data.data;
}

export async function fetchCommunityRules(name) {
  const { data } = await apiClient.get(`/communities/${name}/rules`);
  return data.data;
}
