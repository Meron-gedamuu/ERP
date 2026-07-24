import axios from 'axios';
import BASE_URL from './apiConfig';
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, //  tells browser to send cookies with requests
});
axiosInstance.interceptors.response.use(
  response => response,
  error => {
    console.log('error message', error);
    if (error.response?.status === 401) {
      console.log('401');
      // Trigger logout logic here
      const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`
      localStorage.clear();
      window.location.href = `/auth/signin?redirect=${encodeURIComponent(currentUrl)}`;
    }
    return Promise.reject(error);
  }
);
export default axiosInstance;