import configs from '@/configs/config';
import LocalServices from '@/services/LocalServices';
import api from '@/libs/axios';
import { handleError } from '../Errors';
// Common options for axios requests
const getAxiosOptions = () => ({
  headers: {
    'Content-Type': 'application/json'
    // Authorization: `Bearer ${LocalServices.getServices('token')}`
  }
});

export const getPartnerProfile = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .get(`${configs.api}/partners/${id}/profile`, options)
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
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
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

export const addPartnerPermit = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/permits/add`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};
export const permitRecordCertificateApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/upload/permit-record-certificate`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};

export const updatePartnerPermit = (id, permitId, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/permits/${permitId}`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};

export const deletePartnerPermit = (id, permitId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .delete(`${configs.api}/partners/${id}/permits/${permitId}/delete`, options)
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
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/profileUpdate`, data, options)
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
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/profile-picture`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const deleteProfilePicture = (id, data) => {
  const options = getAxiosOptions();

  return api
    .delete(`${configs.api}/partners/${id}/delete/profile-picture`, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};

export const uploadProvisionDoc = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/uploadCurrentProvisionProof`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadBaufinexStatus = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/uploadBaufinexStatus`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadForumStatus = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/uploadForumStatus`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadCompanyLogo = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/uploadCompanyLogo`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadCompanyIcon = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/uploadCompanyIcon`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadBuildingPicture = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/uploadBuildingPicture`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};

export const uploadCreditScore = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/uploadCreditCardDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadPoliceCertificate = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/uploadCriminalRecordDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadTradeRegisterDoc = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/uploadTradeRegisterDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadPhotoIdDoc = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/uploadPhotoIdDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadInsuranceDoc = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/uploadInsuranceDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadPartnerPermitDocument = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(
      `${configs.api}/partners/${id}/upload-permit-documents`,
      data,
      options
    )
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};

export const uploadProof34iDoc = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/uploadProof34iDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};

export const uploadBusinessRegistrationDoc = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/uploadBusinessRegistrationDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const uploadpersonRegistrationCertificatDoc = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/upload/personRegistrationCertificatDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const personDebtRegisterDocApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/upload/personDebtRegisterDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const personInsolvencyDocApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/upload/personInsolvencyDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const taxClearanceDocApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/upload/taxClearanceDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const socialClearanceDocApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/upload/socialClearanceDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const extractCommercialRegisterDocApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/upload/extractCommercialRegisterDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const articlesAssociatesDocApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/upload/articlesAssociatesDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const shareholderListDocApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/upload/shareholderListDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const transparencyRegisterExtractDocApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/upload/transparencyRegisterExtractDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const businessInfoDocApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/upload/businessInfoDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const partnerContractDocApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/upload/partnerContractDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const dataProcessingDocApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/upload/dataProcessingDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const moneyLaunderingDocApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/upload/moneyLaunderingDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const annexFiveDocApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/upload/annexFiveDoc`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};

export const addWebhookApi = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/add-webhook`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const deleteWebhookApi = (webhookId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .delete(`${configs.api}/partners/${webhookId}/remove-webhook`, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
export const sendDataWebhookApi = (partnerId, webhookId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .get(`${configs.api}/partners/${partnerId}/webhook/${webhookId}/sendData`, options)
    .then((res) => res.data)
    .catch((err) => {
      return handleError(err);
    });
};
