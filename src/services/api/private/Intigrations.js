import configs from '@/configs/config';
import LocalServices from '@/services/LocalServices';
import api from '@/libs/axios';
import { useRouter } from 'next/router';

export const EurospaceIntigrationLists = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/integrations/europace/list`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const ProhypIntigrationLists = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/integrations/prohyp/list`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const EurospaceIntigrationDetails = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/integrations/europace/${id}`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const EurospaceAccountAdd = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/integrations/europace/add`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const EurospaceAccountEnvMode = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/integrations/europace/${id}/mode`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const EurospaceAccountCallBack = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/integrations/europace/callback`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const EurospaceAccountDelete = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/integrations/europace/${id}/deactivate`, {}, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const proCheck24AccountDelete = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .delete(`${configs.api}/integrations/${id}/procheck24/delete`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const proHypAccountDelete = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .delete(`${configs.api}/integrations/${id}/prohyp/delete`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const EurospaceExportCheck = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/loan-applications/${id}/export-europace-caseid-check`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const replaceExportToEuropaceApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/loan-applications/${id}/export-update-europace`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const ImportFromEuropaceApi = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  let url = '';
  if (data.service === 'KREDIT_SMART') {
    url = `${configs.api}/loan-applications/easycredit/${data.integrationId}/europace/import-case/${data.caseId}`;
  } else {
    url = `${configs.api}/integrations/${data.integrationId}/europace/import-case/${data.caseId}`;
  }
  return api
    .post(url, {}, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const ImportFromProhypApi = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  let url = '';

  url = `${configs.api}/loan-applications/:id/import-prohyp`;

  return api
    .post(url, {}, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const saveImportDataApi = (id, relation, service) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  let url = '';
  if (service === 'KREDIT_SMART') {
    url = `${configs.api}/loan-applications/easycredit/${id}/import/save`;
  } else {
    url = `${configs.api}/integrations/${id}/europace/save/import-case`;
  }

  return api
    .post(url, relation, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const getDiffrenceLoanAppApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/integrations/${id}/europace/export/difference`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const ExportLists = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/loan-applications/${id}/export-details`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const ExportImportPools = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/loan-applications/${id}/export-import/pools`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const getEp2EventLogApi = (integrationId, caseId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/integrations/${integrationId}/ep2/event-log/${caseId}`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const getEp2PartnerDetailsApi = (integrationId, partnerId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/integrations/${integrationId}/ep2/partner-details/${partnerId}`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const EuropaceLogin = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/integrations/${id}/europace/silent-login`, {}, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const BlauDirektExport = (integrationId, customerId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(
      `${configs.api}/integrations/${integrationId}/blaudirekt/customer/${customerId}/export`,
      {},
      options
    )
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const PC24IntigrationLists = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/integrations/procheck24/list`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const PC24AccountAdd = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/integrations/procheck24/add`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const ProhypAccountAdd = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/integrations/prohyp/add`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const ProhypAccountUpdate = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
    }
  };
  return api
    .patch(`${configs.api}/integrations/${id}/prohyp`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const ProhypAccountSummaryList = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
    }
  };
  return api
    .get(`${configs.api}/integrations/${id}/prohyp/summary/list`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const ProhypSummaryCaseData = (id, summaryId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
    }
  };
  return api
    .get(`${configs.api}/integrations/${id}/prohyp/summary/${summaryId}`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const ProhypIntentCaseData = (id, intentId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
    }
  };
  return api
    .get(`${configs.api}/integrations/${id}/prohyp/intent-data/${intentId}`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const PC24SilentSignin = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/integrations/${id}/procheck24/silent-login`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const PC24ImportCustomer = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/integrations/${id}/procheck24/export`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const BDImportCustomer = (integrationId, customerId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/integrations/${integrationId}/blaudirekt/${customerId}/import`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const BdSearchCustomer = (integrationId, text) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(
      `${configs.api}/integrations/${integrationId}/blaudirekt/customer/search?text=${text}`,
      options
    )
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

// Validate procheck24 api key
export const validatePr24Key = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/integrations/procheck24/validate`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

// edit integrsations
export const editIntegations = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/integrations/${id}/edit`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const massImportApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/integrations/${id}/ep2/mass-import`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err.response;
    });
};
export const blaudirektAccountAdd = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/integrations/blaudirect/add`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err.response;
    });
};
export const ValidateblaudirektJSON = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/integrations/blaudirekt/vadidate`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err.response;
    });
};
export const blauDirektAccountList = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/integrations/blaudirekt/list`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err.response;
    });
};
export const removeIntegrationApi = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .delete(`${configs.api}/integrations/${id}/delete`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err.response;
    });
};
