import configs from '@/configs/config';
import LocalServices from '@/services/LocalServices';
import axios from 'axios';

export const getPartnerProfile = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return axios
    .get(`${configs.api}/partner/${id}/profile`, options)
    .then((res) => res.data)
    .catch((err) => {
      console.log('ERRRRR', err);
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};
