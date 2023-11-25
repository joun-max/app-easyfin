import axios from 'axios';

export default class Auth {
  constructor() {
    // mock.retore()
  }

  static register(data) {
    const options = {
      headers: {
        'Content-Type': 'application/json'
      }
    };
    return axios
      .post(`${process.env.API_URL}/signup`, data, options)
      .then((res) => res.data)
      .catch((err) => console.log(err));
  }

  static login(data) {
    const options = {
      headers: {
        'Content-Type': 'application/json'
      }
    };
    return axios
      .post(`${process.env.API_URL}/signin`, data, options)
      .then((res) => res.data)
      .catch((err) => {
        console.log(err.response);
        if (err.response) {
          return err.response.data;
        } else {
          return { code: 500 };
        }
      });
  }

  static forgotPassword(data) {
    const options = {
      headers: {
        'Content-Type': 'application/json'
      }
    };
    return axios
      .post(`${process.env.API_URL}/auth/forgot-password`, data, options)
      .then((res) => res.data)
      .catch((err) => err.response);
  }
  static resetPassword(data) {
    const options = {
      headers: {
        'Content-Type': 'application/json'
      }
    };
    return axios
      .post(`${process.env.API_URL}/auth/reset-password`, data, options)
      .then((res) => res.data)
      .catch((err) => err.response);
  }
}
