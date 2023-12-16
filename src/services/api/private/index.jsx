import LocalServices from '@/services/LocalServices';
import axios from 'axios';

axios.interceptors.response.use(
  (response) => {
    return response;
  },
  function (error) {
    const originalRequest = error.config;
    console.log('INTERPERTOR');
    if (error.response.status === 401 && error.response.data?.error?.code === 'TOKEN_EXPIRED') {
      originalRequest._retry = true;
      const access_token = error.response.data.accessToken;
      console.log('Access', access_token);
      LocalServices.setService('token', access_token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      return axios(originalRequest);
    }
    if (error.response.status === 403) {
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

export const validateToken = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${process.env.API_URL}/validate-token`, {}, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const rolesApi = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${process.env.API_URL_APP}/partner/roles`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const invitesApi = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${process.env.API_URL_APP}/partner/invites`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const acceptInvite = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${process.env.API_URL_APP}/partner/acceptInvite/${data.inviteId}`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const rejectInvite = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${process.env.API_URL_APP}/partner/rejectInvite/${data.inviteId}`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const partnerOnboardingList = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${process.env.API_URL_APP}/partner/onboardings`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const sendPartnerInviteApi = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${process.env.API_URL_APP}/partners/invite`, data, options)
    .then((res) => {
      return res.data;
    })
    .catch((err) => err.response);
};

export const partnerInvitesApi = (page) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return axios
    .get(`${process.env.API_URL_APP}/partners/list-invited?page=${page}`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err.response;
    });
};
export const deleteInvitesApi = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return axios
    .post(`${process.env.API_URL_APP}/partners/invite/${id}/delete`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err.response;
    });
};

export const partnerActiveApi = (page) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return axios
    .get(`${process.env.API_URL_APP}/partners/list?page=${page}`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err.response;
    });
};

export const partnerRequestApi = (page) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return axios
    .get(`${process.env.API_URL_APP}/partners/requests?page=${page}`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err.response;
    });
};

export const showPartnerApi = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return axios
    .get(`${process.env.API_URL_APP}/partners/${id}/show`, options)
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

export const PartnerStatusApi = (id, status) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return axios
    .post(`${process.env.API_URL_APP}/partners/${id}/statusUpdate`, status, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};

export const switchAccount = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${process.env.API_URL_APP}/switch-dashboard/${id}`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const InviteCustomerApi = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${process.env.API_URL_APP}/customers/invite`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const CreateLoanApplicationApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${process.env.API_URL_APP}/customers/${id}/create-loan-application`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
