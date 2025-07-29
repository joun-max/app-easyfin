import configs from '@/configs/config';
import axios from 'axios';

export const login = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
    }
  };
  return axios
    .post(`${configs.api}/auth/signin`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      console.log(err.response);
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};

export const forgotPassword = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
    }
  };
  return axios
    .post(`${configs.api}/password/forgot`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
