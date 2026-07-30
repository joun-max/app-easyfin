import configs from '@/configs/config';
import LocalServices from '@/services/LocalServices';
import api from '@/libs/axios';

export const createNewticket = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/tickets/create`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const getTickets = (params = {}) => {
  const options = {
    params,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache',
      Pragma: 'no-cache',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/tickets/list`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const viewTicket = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/tickets/${id}`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const updateTicket = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .put(`${configs.api}/tickets/${id}/update`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const updateTicketAttachment = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/tickets/${id}/attachments`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const addCommentApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/tickets/${id}/comment`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const removeCommentApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/tickets/${id}/comment/remove`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const updateTicketStatus = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .patch(`${configs.api}/tickets/${id}/status`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const removeTicket = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .delete(`${configs.api}/tickets/${id}/delete`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const uploadTicketAttachments = (data) => {
  console.log('UPLOAD ATTTTTTTTTTTTTTT');
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/tickets/upload/attachments`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
