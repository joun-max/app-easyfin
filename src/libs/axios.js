import axios from 'axios';
import appConfig from '@/configs/config';

const api = axios.create({
  baseURL: appConfig.api,
  headers: {
    'Content-Type': 'application/json'
  }
});

export default api;
