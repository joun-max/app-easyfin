/*
 *
 *
 * Leads
 *
 *
 */
import configs from '@/configs/config';
import LocalServices from '@/services/LocalServices';
import api from '@/libs/axios';

export const addLeads = (page, type) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/leads/create?page=${page.page}`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * Leads list
 *
 *
 */

export const getLeads = (page, searchParam, filters, limit) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(
      `${configs.api}/leads/list?page=${page}${searchParam ? '&q=' + searchParam : ''}&limit=${limit}`,
      { filters },
      options
    )
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * Leads details
 *
 *
 */

export const leadDetails = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/leads/${id}/details`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
