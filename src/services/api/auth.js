import axios from 'axios';

export const login = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
    }
  };
  return axios
    .post(`${process.env.API_URL_APP}/signin`, data, options)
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
    .post(`${process.env.API_URL}/password/forgot`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
