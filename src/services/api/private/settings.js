import configs from '@/configs/config';
import LocalServices from '@/services/LocalServices';
import api from '@/libs/axios';
import { UserRoleEnum } from '@/utils/userRoleEnum';

// Common options for axios requests
const getAxiosOptions = () => ({
  headers: {
    'Content-Type': 'application/json',
    // Authorization: `Bearer ${LocalServices.getServices('token')}`
  },
  timeout: 10000 // Set a timeout of 10 seconds
});

export const getCompanySettings = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .get(`${configs.api}/company/settings`, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};
export const getPartnerSettings = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .get(`${configs.api}/partners/settings`, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};
export const updateCompanySettings = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/company/settings/update`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};

export const updatePartnerSettings = (roleId, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partner/${roleId}/settings/update`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};

export const getCompanyDetails = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .get(`${configs.api}/get-company-details`, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};

export const getWidgetScript = (roleId, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/${roleId}/generate-widget`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};
export const updateWidgetStatus = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .get(`${configs.api}/widget/${id}/change-status`, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};

export const getWidget = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .get(`${configs.api}/${id}/get-widget`, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};
export const saveSmptSettings = (data, role) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  let url;
  let sendData;
  if (role?.role === UserRoleEnum.OWNER) {
    url = `${configs.api}/company/settings/update`;
    sendData = { smtp: data };
  }
  if (role?.role === UserRoleEnum.MAKLER) {
    url = `${configs.api}/partner/${role?.roleId}/settings/update`;
    sendData = { type: 'SMTP', smtp: data };
  }
  return api
    .post(url, sendData, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};
export const testSmptSettings = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/settings/smpt/test`, {}, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};
export const updateEmailTemplate = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/email-templates/update`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};
export const getSingleMailTemplateViaTypeApi = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/email-templates`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};
export const getSingleMailTemplateApi = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .get(`${configs.api}/email-templates/${id}`, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};
export const getEmailTemplateApi = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .get(`${configs.api}/email-templates`, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};
