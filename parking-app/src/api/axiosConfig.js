import axios from 'axios';

// ⚠️ Replace this IP with your backend IP (not localhost)
const API_BASE_URL = 'http://10.163.23.66:8000'; 

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
});

console.log('🔗 Axios baseURL:', API_BASE_URL);

export default api;
