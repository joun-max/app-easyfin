import axios from 'axios';
import LocalServices from '@/services/LocalServices';

let originalRequest;

// axios.interceptors.request.use(
//   (config) => {
//     if (config.url === 'https://api.admin.dev.easyfin.io/v1/signin') {
//       return config; // Do not modify the config for the excluded URL
//     }
//     // Check if a token is available in your authentication service
//     const token = LocalServices.getServices('token');

//     // Set common headers for every request
//     config.headers.common['Authorization'] = token ? `Bearer ${token}` : null;
//     config.headers.common['Content-Type'] = 'application/json';

//     // You can also set custom headers specific to certain requests
//     // config.headers['Custom-Header'] = 'Custom Value';

//     return config;
//   },
//   (error) => {
//     return Promise.reject(error);
//   }
// );

axios.interceptors.response.use(
  (response) => {
    console.log('jounnnnn', response);
    if (response.status === 401) {
      console.log('JOUNNNN');
      originalRequest._retry = true;
      const access_token = response.data.accessToken;
      LocalServices.setService('token', access_token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      return axios(originalRequest);
    }
    if (response.status === 403) {
      console.log('JSGHFG');
      redirectToLoginPage();
    }
    return response;
  },
  function (error) {
    console.log('INTERCEPTOR', error.response?.status);
    const originalRequest = error.config;
    if (error.response?.status === 401) {
      console.log('JOUNNNN');
      originalRequest._retry = true;
      const access_token = error.response?.data?.accessToken;
      LocalServices.setService('token', access_token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      return axios(originalRequest);
    }
    if (error.response?.status === 403) {
      console.log('JSGHFG');
      redirectToLoginPage();
    }
    return Promise.reject(error);
  }
);

function redirectToLoginPage() {
  // Replace with your logic to redirect to the login page
  localStorage.removeItem('userData');
  localStorage.removeItem('accessToken');
  window.location.href = '/';
}

export const RequestCompanyApi = (page) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return axios
    .get(`${process.env.API_URL}/companies/requests?page=${page}`, options)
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

export const ActiveCompanyApi = (page) => {
  console.log('CALLED');
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return axios
    .get(`${process.env.API_URL}/companies/list?page=${page}`, options)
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

export const ShowCompanyApi = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return axios
    .get(`${process.env.API_URL}/companies/${id}/show`, options)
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

export const CompanyStatusApi = (id, status) => {
  const options = {};

  return axios
    .post(`${process.env.API_URL}/companies/${id}/statusUpdate`, { status }, options)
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
