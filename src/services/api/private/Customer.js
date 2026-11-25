import configs from '@/configs/config';
import LocalServices from '@/services/LocalServices';
import api from '@/libs/axios';
import { useRouter } from 'next/router';

export const createNewCustomer = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/customers/create/new`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const createCustomer = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/customers/create`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const getCustomerSocialApi = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/customers/${id}/social`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const CustomerOverview = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/customers/overview/${id}`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const CustomerDetails = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/customers/details/${id}`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const updateDetailsApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/customers/details/${id}/edit`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const saveCustomerDocument = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/customers/${id}/saveDocument`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const getCustomerDocument = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/customers/${id}/documents`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const deleteCustomerDocument = (id, documentId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .delete(`${configs.api}/customers/${id}/document/${documentId}/delete`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const CustomerGetAddresses = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/customers/${id}/addresses`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const AddAddress = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/customers/${id}/address/add`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const EditAddress = (id, addressId, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/customers/${id}/address/${addressId}/edit`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const DeleteAddress = (id, addressId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .delete(`${configs.api}/customers/${id}/address/${addressId}/delete`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

// Customer contacts apis

export const CustomerGetContacts = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/customers/${id}/contacts`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const AddContacts = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/customers/${id}/contact/add`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const EditContacts = (id, contactId, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/customers/${id}/contact/${contactId}/edit`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const DeleteContact = (id, contactId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .delete(`${configs.api}/customers/${id}/contact/${contactId}/delete`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const AddProject = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/customers/${id}/project/add`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const RemoveProject = (id, projectid) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .delete(`${configs.api}/customers/${id}/project/${projectid}/delete`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const ListProjects = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/customers/${id}/projects`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const CustomerProfileApi = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/customers/create-profile`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const CustomerRelationshipApi = (profileId, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/customers/${profileId}/add-relation`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const RemoveRelationship = (id, relationId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .delete(`${configs.api}/customers/${id}/relationship/${relationId}/delete`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const loanApplications = (id, relationId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/customers/${id}/loan-applications`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const updateOverviewApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/customers/overview/${id}/edit`, data, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

/*
 *
 *
 * Delete application
 *
 */
export const deletesoft = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .delete(`${configs.api}/customers/${id}/delete`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const deleteHard = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .delete(`${configs.api}/customers/${id}/hard-delete`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const getRelatedCustomer = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/customers/${id}/relatedCustomers`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const createNoteApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/customers/${id}/note`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const getNotesApi = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/customers/${id}/note`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const deleteNoteApi = (id, noteId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .delete(`${configs.api}/customers/${id}/note/${noteId}`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
