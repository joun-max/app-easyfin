import axios from 'axios';

export const LoginApi = (data) => {
  const options = {};
  console.log(data);
  return axios
    .post(`${process.env.API_URL}/signin`, data, options)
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
