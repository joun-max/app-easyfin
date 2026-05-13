import configs from '@/configs/config';
import api from '@/libs/axios';
import { toast } from 'react-toastify';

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
      if (err.status === 429) {
        toast.error(`Zu viele Anmeldeversuche. Bitte versuche es in einer Minute erneut.`, {
          position: 'bottom-left'
        });
      } else {
        toast.error(err?.message, {
          position: 'bottom-left'
        });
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
