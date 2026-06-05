import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL as string,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('nzjb_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use((response) => {
  if (response.data && 'data' in response.data) {
    response.data = response.data.data;
  }
  return response;
});

export default apiClient;
