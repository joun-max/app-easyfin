import axios from 'axios';
import appConfig from '@/configs/config';
import LocalServices from '@/services/LocalServices';

const publicAxios = axios.create({
  baseURL: appConfig.api
});

export default publicAxios;
