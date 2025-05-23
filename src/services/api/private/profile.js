import configs from '@/configs/config';
import LocalServices from '@/services/LocalServices';
import axios from 'axios';
import { handleError } from '../Errors';
// Common options for axios requests
const getAxiosOptions = () => ({
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${LocalServices.getServices('token')}`
  },
  timeout: 10000 // Set a timeout of 10 seconds
});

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
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};
export const getPartnerApprovedProfile = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return axios
    .get(`${configs.api}/partners/${id}/approved/show`, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};

export const saveBasicInfo = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return axios
    .post(`${configs.api}/partner/${id}/profileUpdate`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};
export const updateProfilePicture = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    },
    timeout: 10000 // Set a timeout of 10 seconds
  };

  return axios
    .post(`${configs.api}/partner/${id}/profile-picture`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const deleteProfilePicture = (id, data) => {
  const options = getAxiosOptions();

  return axios
    .delete(`${configs.api}/partner/${id}/delete/profile-picture`, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};

export const uploadProvisionDoc = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    },
    timeout: 10000 // Set a timeout of 10 seconds
  };

  return axios
    .post(`${configs.api}/partner/${id}/uploadCurrentProvisionProof`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadBaufinexStatus = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    },
    timeout: 10000 // Set a timeout of 10 seconds
  };

  return axios
    .post(`${configs.api}/partner/${id}/uploadBaufinexStatus`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadForumStatus = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    },
    timeout: 10000 // Set a timeout of 10 seconds
  };

  return axios
    .post(`${configs.api}/partner/${id}/uploadForumStatus`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadCompanyLogo = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    },
    timeout: 10000 // Set a timeout of 10 seconds
  };

  return axios
    .post(`${configs.api}/partner/${id}/uploadCompanyLogo`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadBuildingPicture = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    },
    timeout: 10000 // Set a timeout of 10 seconds
  };

  return axios
    .post(`${configs.api}/partner/${id}/uploadBuildingPicture`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};

export const uploadCreditScore = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    },
    timeout: 10000 // Set a timeout of 10 seconds
  };

  return axios
    .post(`${configs.api}/partner/${id}/uploadCreditCardDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadPoliceCertificate = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    },
    timeout: 10000 // Set a timeout of 10 seconds
  };

  return axios
    .post(`${configs.api}/partner/${id}/uploadCriminalRecordDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadTradeRegisterDoc = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    },
    timeout: 10000 // Set a timeout of 10 seconds
  };

  return axios
    .post(`${configs.api}/partner/${id}/uploadTradeRegisterDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadPhotoIdDoc = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    },
    timeout: 10000 // Set a timeout of 10 seconds
  };

  return axios
    .post(`${configs.api}/partner/${id}/uploadPhotoIdDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadInsuranceDoc = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    },
    timeout: 10000 // Set a timeout of 10 seconds
  };

  return axios
    .post(`${configs.api}/partner/${id}/uploadInsuranceDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
