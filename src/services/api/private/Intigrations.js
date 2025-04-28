import configs from '@/configs/config';
import LocalServices from '@/services/LocalServices';
import axios from 'axios';
import { useRouter } from 'next/router';

axios.interceptors.response.use(
  (response) => {
    // console.log('RESPONSE iiiii', response);

    return response;
  },
  function (error) {
    const originalRequest = error.config;
    // console.log('error ttttt');
    if (error?.response?.status === 401 && error?.response?.data?.error?.code === 'TOKEN_EXPIRED') {
      originalRequest._retry = true;
      const access_token = error?.response?.data?.data?.accessToken;
      if (access_token) {
        // console.log('RESPONSE bbbbbbbbbbbb');
        LocalServices.setService('token', access_token);
        axios.options.headers.Authorization = `Bearer ${access_token}`;
        return axios(originalRequest);
      } else {
        // console.log('RESPONSE aaaaaaaaaaaa');

        redirectToLoginPage();
      }
    }
    if (error?.response?.status === 403 && error?.response?.data?.error?.code === 'TOKEN_REVOKED') {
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

export const EurospaceIntigrationLists = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${configs.api}/integrations/europace/list`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const EurospaceAccountAdd = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/integrations/europace/add`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const EurospaceAccountEnvMode = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/integrations/europace/${id}/mode`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const EurospaceAccountCallBack = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/integrations/europace/callback`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const EurospaceAccountDelete = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/integrations/europace/${id}/deactivate`, {}, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const EurospaceExportCheck = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/loan-applications/${id}/export-europace-caseid-check`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const replaceExportToEuropaceApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/loan-applications/${id}/export-update-europace`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const ImportFromEuropaceApi = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(
      `${configs.api}/integrations/${data.integrationId}/europace/import-case/${data.caseId}`,
      {},
      options
    )
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const saveImportDataApi = (id, relation) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/integrations/${id}/europace/save/import-case`, relation, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const getDiffrenceLoanAppApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/integrations/${id}/europace/export/difference`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const ExportLists = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${configs.api}/loan-applications/${id}/export-details`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const EuropaceLogin = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/integrations/${id}/europace/silent-login`, {}, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const BlauDirektExport = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/integrations/blaudirekt/customer/${id}/export`, {}, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const PC24IntigrationLists = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${configs.api}/integrations/procheck24/list`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const PC24AccountAdd = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .post(`${configs.api}/integrations/procheck24/add`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const PC24SilentSignin = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${configs.api}/integrations/${id}/procheck24/silent-login`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
