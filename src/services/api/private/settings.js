import configs from '@/configs/config';
import LocalServices from '@/services/LocalServices';
import api from '@/libs/axios';

// Common options for axios requests
const getAxiosOptions = () => ({
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${LocalServices.getServices('token')}`
  },
  timeout: 10000 // Set a timeout of 10 seconds
});

export const getCompanySettings = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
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
export const updateCompanySettings = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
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
      Authorization: `Bearer ${LocalServices.getServices('token')}`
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
      Authorization: `Bearer ${LocalServices.getServices('token')}`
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
      Authorization: `Bearer ${LocalServices.getServices('token')}`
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
      Authorization: `Bearer ${LocalServices.getServices('token')}`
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
      Authorization: `Bearer ${LocalServices.getServices('token')}`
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
export const saveSmptSettings = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/settings/smpt/save`, { smtp: data }, options)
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
      Authorization: `Bearer ${LocalServices.getServices('token')}`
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
