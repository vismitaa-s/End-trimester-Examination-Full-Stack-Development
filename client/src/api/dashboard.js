import apiClient from './client';

export async function fetchDashboardStats() {
  const { data } = await apiClient.get('/dashboard/stats');
  return data.data;
}
