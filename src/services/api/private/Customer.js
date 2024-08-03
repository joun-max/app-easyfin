import configs from '@/configs/config';
import LocalServices from '@/services/LocalServices';
import axios from 'axios';

axios.interceptors.response.use(
  (response) => {
    return response;
  },
  function (error) {
    const originalRequest = error.config;

    if (error.response.status === 401 && error.response.data?.error?.code === 'TOKEN_EXPIRED') {
      originalRequest._retry = true;
      const access_token = error.response.data.data.accessToken;
      LocalServices.setService('token', access_token);
      axios.options.headers.Authorization = `Bearer ${access_token}`;
      return axios(originalRequest);
    }
    if (error.response.status === 403 && error.response.data?.error?.code === 'TOKEN_REVOKED') {
      // redirectToLoginPage();
    }
    return Promise.reject(error);
  }
);

export const CustomerOverview = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${configs.api}/customers/overview/${id}`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const CustomerGetAddresses = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${configs.api}/customers/${id}/addresses`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const AddAddress = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/customers/${id}/address/add`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const EditAddress = (id, addressId, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/customers/${id}/address/edit/${addressId}`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const DeleteAddress = (id, addressId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .delete(`${configs.api}/customers/${id}/address/delete/${addressId}`, {}, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

// Customer contacts apis

export const CustomerGetContacts = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${configs.api}/customers/${id}/contacts`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const AddContacts = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/customers/${id}/contact/add`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const EditContacts = (id, contactId, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/customers/${id}/contact/edit/${contactId}`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const DeleteContact = (id, contactId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .delete(`${configs.api}/customers/${id}/contact/delete/${contactId}`, {}, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const AddProject = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/customers/${id}/project/add`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const ListProjects = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${configs.api}/customers/${id}/projects`,  options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
