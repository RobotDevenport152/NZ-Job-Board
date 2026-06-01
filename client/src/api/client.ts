import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL as string,
});

apiClient.interceptors.response.use((response) => {
  if (response.data && 'data' in response.data) {
    response.data = response.data.data;
  }
  return response;
});

export default apiClient;
