import configs from '@/configs/config';
import api from '@/libs/axios';

export const login = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
    }
  };
  return api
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
  return api
    .post(`${configs.api}/password/forgot`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
