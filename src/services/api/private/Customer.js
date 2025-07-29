import configs from '@/configs/config';
import LocalServices from '@/services/LocalServices';
import axios from 'axios';
import { useRouter } from 'next/router';

axios.interceptors.response.use(
  (response) => {
    // console.log('RESPONSE ccccc', response);

    return response;
  },
  function (error) {
    const originalRequest = error.config;
    // console.log('error cccc');

    if (error.response.status === 401 && error.response.data?.error?.code === 'TOKEN_EXPIRED') {
      originalRequest._retry = true;
      const access_token = error?.response?.data?.data?.accessToken;
      if (access_token) {
        // console.log('RESPONSE lllllllllllll');

        LocalServices.setService('token', access_token);
        axios.options.headers.Authorization = `Bearer ${access_token}`;
        return axios(originalRequest);
      } else {
        // console.log('RESPONSE mmmmmmmmmmm');

        redirectToLoginPage();
      }
    }
    if (error.response.status === 403 && error.response.data?.error?.code === 'TOKEN_REVOKED') {
      // console.log('RESPONSE rrrrrrrrrrr');

      redirectToLoginPage();
    }
    return Promise.reject(error);
  }
);

function redirectToLoginPage() {
  // Replace with your logic to redirect to the login page
  localStorage.removeItem('userData');
  localStorage.removeItem('accessToken');

  window.location.href = '/signin';
}

export const createNewCustomer = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/customers/create/new`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const createCustomer = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/customers/create`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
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
    .delete(`${configs.api}/customers/${id}/address/delete/${addressId}`, options)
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
    .delete(`${configs.api}/customers/${id}/contact/delete/${contactId}`, options)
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

export const RemoveProject = (id, projectid) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .delete(`${configs.api}/customers/${id}/project/delete/${projectid}`, options)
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
    .get(`${configs.api}/customers/${id}/projects`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const CustomerProfileApi = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/customers/create-profile`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const CustomerRelationshipApi = (profileId, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/customers/${profileId}/add-relation`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const RemoveRelationship = (id, relationId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .delete(`${configs.api}/customers/${id}/relationship/delete/${relationId}`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const loanApplications = (id, relationId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${configs.api}/customers/${id}/loan-applications`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const updateOverviewApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/customers/overview/${id}/edit`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

/*
 *
 *
 * Delete application
 *
 */
export const deletesoft = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .delete(`${configs.api}/customers/${id}/delete`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const deleteHard = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .delete(`${configs.api}/customers/${id}/hard-delete`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const getRelatedCustomer = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${configs.api}/customers/${id}/relatedCustomers`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
