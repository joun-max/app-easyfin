/*
 *
 *
 * Leads
 *
 *
 */

export const addLeads = (page, type) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${configs.api}/lead/create?page=${page.page}`, options)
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

export const getLeads = (page) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${configs.api}/lead/list?page=${page}`, options)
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
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return axios
    .get(`${configs.api}/lead/${id}/details`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
