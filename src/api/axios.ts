import axios from 'axios';
import BASE_URL from './apiConfig';

const axiosInstance = axios.create({
  baseURL: BASE_URL === "/api/" ? '' : BASE_URL,
 withCredentials: true, //  tells browser to send cookies with requests
 
});
axiosInstance.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Trigger logout logic here
        localStorage.clear();
		window.location.href = '/auth/signin';
    }
    return Promise.reject(error);
  }
);
export default axiosInstance;