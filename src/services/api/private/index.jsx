import configs from '@/configs/config';
import LocalServices from '@/services/LocalServices';
import api from '@/libs/axios';
import publicAxios from '@/libs/publicAxios';

// axios.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     const originalRequest = error.config;

//     // Token expired - try refreshing
//     if (
//       error?.response?.status === 401 &&
//       error?.response?.data?.error?.code === 'TOKEN_EXPIRED' &&
//       !originalRequest._retry
//     ) {
//       originalRequest._retry = true;

//       const access_token = error?.response?.data?.data?.accessToken;
//       if (access_token) {
//         // Save token locally
//         LocalServices.setService('token', access_token);

//         // Update original request with new token
//         originalRequest.headers['Authorization'] = `Bearer ${access_token}`;

//         // Retry original request
//         return api(originalRequest);
//       } else {
//         redirectToLoginPage();
//         return Promise.reject(error);
//       }
//     }

//     // Token revoked - logout
//     if (error?.response?.status === 403 && error?.response?.data?.error?.code === 'TOKEN_REVOKED') {
//       redirectToLoginPage();
//       return Promise.reject(error);
//     }

//     // All other errors
//     return Promise.reject(error);
//   }
// );

// function redirectToLoginPage() {
//   // Replace with your logic to redirect to the login page
//   localStorage.removeItem('userData');
//   localStorage.removeItem('accessToken');

//   window.location.href = '/signin';
// }

export const validateToken = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/validate-token`, {}, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const statsDashboard = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/stats`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};
export const forceValidateToken = (token) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  };
  return api
    .post(`${configs.api}/validate-token`, { tokenTransfer: true }, options)
    .then((res) => res.data)
    .catch((err) => {
      return err;
    });
};

export const newroleApi = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/partners/create-role`, {}, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

// quick partner add
export const quickPartner = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/partners/add-quick-partner`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const rolesApi = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/partners/roles`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const invitesApi = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/partners/invites`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const acceptInvite = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/partners/acceptInvite/${data.inviteId}`, {}, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const rejectInvite = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/partners/rejectInvite/${data.inviteId}`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const partnerOnboardingList = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/partners/onboardings`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const sendPartnerInviteApi = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/partners/invite`, data, options)
    .then((res) => {
      return res.data;
    })
    .catch((err) => err.response);
};
export const editPartnerInviteApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/partners/${id}/invite`, data, options)
    .then((res) => {
      return res.data;
    })
    .catch((err) => err.response);
};
export const getWebhookApi = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/partners/webhook`, options)
    .then((res) => {
      return res.data;
    })
    .catch((err) => err.response);
};

export const reSendPartnerInviteApi = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/partners/${id}/resend-invite`, {}, options)
    .then((res) => {
      return res.data;
    })
    .catch((err) => err.response);
};

export const partnerInvitesApi = (page, q, limit) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .get(
      `${configs.api}/partners/list-invited?page=${page}${q ? '&q=' + q : ''}&limit=${limit}`,
      options
    )
    .then((res) => res.data)
    .catch((err) => {
      return err.response;
    });
};
export const deleteInvitesApi = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/invite/${id}/delete`, {}, options)
    .then((res) => res.data)
    .catch((err) => {
      return err.response;
    });
};

export const partnerAllActiveApi = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .get(`${configs.api}/partners/all`, options)
    .then((res) => res.data)
    .catch((err) => {
      return err.response;
    });
};
export const partnerActiveApi = (page, q, filters, limit = 10) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(
      `${configs.api}/partners/list?page=${page}${q ? '&q=' + q : ''}&limit=${limit}`,
      { filters },
      options
    )
    .then((res) => res.data)
    .catch((err) => {
      return err.response;
    });
};

export const partnerRequestApi = (page, q, filters, limit = 10) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(
      `${configs.api}/partners/requests?page=${page}${q ? '&q=' + q : ''}&limit=${limit}`,
      { filters },
      options
    )
    .then((res) => res.data)
    .catch((err) => {
      return err.response;
    });
};

export const showPartnerApi = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .get(`${configs.api}/partners/${id}/show`, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};

export const PartnerStatusApi = (id, status) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  return api
    .post(`${configs.api}/partners/${id}/statusUpdate`, status, options)
    .then((res) => res.data)
    .catch((err) => {
      if (err.response) {
        return err.response.data;
      } else {
        return { code: 500 };
      }
    });
};

/*
 *
 *
 * Switch dashboard
 *
 */
export const switchDashboard = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/switch-dashboard/${id}`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Invite customer
 *
 */
export const InviteCustomerApi = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/customers/invite`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Create loan application
 *
 */

export const CreateLoanApplicationApi = (id, data, leadId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/customers/${id}/create-loan-application`, { ...data, leadId }, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * Create easyCredit loan application
 *
 */

export const CreateEasyCreditLoanApi = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/loan-applications/easycredit/create`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * this api provides document which been extracted directly from europace
 *
 */
export const getCaseDocumentEP2Api = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/loan-applications/${id}/get-case-documents`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * this api provides document for existing case.
 *
 */
export const aimportDocument = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/loan-applications/${id}/import-case-documents`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * this api download the case document
 *
 */
// export const downloadDocumentEP2Api = (id, mediId) => {
//   const options = {
//     headers: {
//       'Content-Type': 'application/json',
//       Authorization: `Bearer ${LocalServices.getServices('token')}`
//     }
//   };
//   return api
//     .get(`${configs.api}/loan-applications/${id}/case-document/${mediId}/download`, options)
//     .then((res) => res.data)
//     .catch((err) => err.response);
// };

export const downloadDocumentEP2Api = async (id, mediId) => {
  try {
    const response = await api.get(
      `${configs.api}/loan-applications/${id}/case-document/${mediId}/download`,

      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${LocalServices.getServices('token')}`
        }
      }
    );

    return {
      data: response.data,
      fileName: getFileNameFromDisposition(response.headers['Content-Disposition']),
      error: null
    };
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Unknown error';

    // Optional: log it, or send to Sentry, etc.
    console.error('getAllModules failed:', message);

    return {
      data: null,
      error: {
        status: error.response?.status || 500,
        message
      }
    };
  }
};

/*
 *
 *
 * get easyCredit loan application
 *
 */

export const getEasyCreditLoanApi = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/loan-applications/easycredit/${id}/show`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * update easyCredit loan application
 *
 */

export const saveEasyCreditLoanApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/loan-applications/easycredit/${id}/save`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * save import prohyp loan application
 *
 */

export const saveImportDataProhyp = (exportImportId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/loan-applications/save-prohyp/${exportImportId}`, {}, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * save export prohyp loan application
 *
 */

export const exportDataProhypApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/loan-applications/${id}/export-prohyp`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Loan aplication list
 *
 */
export const loanApplicationApi = (page, q, filters, limit = 25) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(
      `${configs.api}/loan-applications/list?page=${page}${q ? '&q=' + q : ''}&limit=${limit}`,
      { filters },
      options
    )
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * Loan aplication list for limited data
 *
 */
export const loanApplicationShortApi = (page, q, filters, limit = 25) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(
      `${configs.api}/loan-applications/short-list?page=${page}${q ? '&q=' + q : ''}&limit=${limit}`,
      { filters },
      options
    )
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * Duplicate easybaufi Loan aplication
 *
 */
export const duplicateCaseApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/loan-applications/${id}/duplicate`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * easyCredit Loan aplication list
 *
 */
export const easyCreditListApi = (page, q, filters, limit = 25) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(
      `${configs.api}/loan-applications/easycredit/list?page=${page}${q ? '&q=' + q : ''}&limit=${limit}`,
      { filters },
      options
    )
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * Loan aplication kanban view list
 *
 */
export const loanApplicationKanbanViewApi = (page, q, filters, limit = 25) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(
      `${configs.api}/loan-applications/kanban?page=${page}${q ? '&q=' + q : ''}&limit=${limit}`,
      { filters },
      options
    )
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Loan aplication kanban stage change view list
 *
 */
export const loanApplicationStageApi = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(
      `${configs.api}/loan-applications/${data?.id}/kanban/update-stage`,
      { stage: data.stage },
      options
    )
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Loan aplication kanban order change t
 *
 */
export const loanApplicationOrderApi = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/loan-applications/kanban/update-order`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Loan aplication details
 *
 */
export const showLoanApplicationApi = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/loan-applications/${id}/show`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * save application
 *
 */
export const saveLoanApplicationApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .patch(`${configs.api}/loan-applications/${id}/save`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * Re-assign agent application
 *
 */
export const reAssignAgent = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/loan-applications/${id}/update-agent`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * Re-assign roles for application
 *
 */
export const assignRoleToApplication = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/loan-applications/${id}/add-roles`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Visibility application
 *
 */
export const visibilityLoanApp = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/loan-applications/${id}/visibility`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * Archive application
 *
 */
export const archiveLoanApp = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .delete(`${configs.api}/loan-applications/${id}/archive`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * Undo Archive application
 *
 */
export const undoArchiveLoanApp = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/loan-applications/${id}/undo-archive`, {}, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Delete application
 *
 */
export const deleteLoanApp = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .delete(`${configs.api}/loan-applications/${id}/delete`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * All Customer list
 *
 */
export const allCustomerApi = (getData = false) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/customers/all?getData=${getData}`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Customers list
 *
 */
export const customersListApi = (page, q, filters, limit) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(
      `${configs.api}/customers/list?page=${page}${q ? '&q=' + q : ''}&limit=${limit}`,
      { filters },
      options
    )
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Single Customer details
 *
 */
export const customerShowApi = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/customers/${id}/show`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Single Customer loan applications list
 *
 */
export const customerLoansApi = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/customers/${id}/loan-applications`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Export application to europase
 *
 *
 */
let percent = 0;
export const exportToEuropaceApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  let url;
  if (data?.service === 'KREDIT_SMART') {
    url = `${configs.api}/loan-applications/easycredit/${id}/export`;
  } else {
    url = `${configs.api}/loan-applications/${id}/export-europace`;
  }
  return api
    .post(url, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Recommendation invite
 *
 *
 */

export const recommendationApi = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/partners/recommend`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * Partner status change
 *
 *
 */

export const partnerChangeStatusApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/partners/${id}/status-change`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * Create clearance
 *
 */
export const createClearance = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/partners/${id}/assign-clearance`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * Get clearance list
 *
 */
export const listClearance = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/partners/${id}/clearance-list`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * Approve partner clearance
 *
 */
export const approveClearance = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/partners/${id}/clearance-approve`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 *  partner clearance
 *
 */
export const getClearance = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/partners/${id}/clearance`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 *  partner clearance
 *
 */
export const removeClearanceApi = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .delete(`${configs.api}/partners/${id}/clearance-revoke`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Switch account
 *
 *
 */

export const switchUser = (roleId, partnerId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/switch-partner/${roleId}/${partnerId}`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * logoutImpersonate
 *
 *
 */

export const logoutImpersonate = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/auth/logout-impersonate`, {}, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * Activity logs
 *
 *
 */

export const getActivityLogs = (page, type) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(
      `${configs.api}/activity?page=${page.page}`,
      { moduleType: type, partner: page.partner },
      options
    )
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Archive application
 *
 */
export const partnerArchive = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .delete(`${configs.api}/partners/${id}/archive`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * Document slot category
 *
 */
export const slotCategoriesApi = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/documents/slot-categories`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * Customer slot creation
 *
 */
export const createCustomSlotDocument = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/documents/slot-group/${id}/add-custome-slot`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * delete  custome slot
 *
 */
export const deleteCustomSlotDocument = (id, presetid) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .delete(`${configs.api}/documents/slot-group/${id}/delete-slot/${presetid}`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * loan caseID fetch offer api
 *
 */
export const fetchOffers = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/loan-applications/${id}/offers`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * loan caseID fresh fetch offer api
 *
 */
export const regenerateOffers = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/loan-applications/${id}/offers/regenerate`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * Generate offer for easyCredit Case
 *
 */
export const regenerateEasyCreditOffers = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(`${configs.api}/loan-applications/easycredit/${id}/fetch-offers`, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * loan caseID save offer api
 *
 */
export const saveOffer = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(
      `${configs.api}/loan-applications/${data.id}/offer/save`,
      {
        integrationId: data.integrationId,
        resultId: data.resultId,
        offerNumber: data.offerNumber,
        importExportId: data?.importExportId
      },
      options
    )
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * loan caseID save offer api
 *
 */
export const saveEasyCreditOffer = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .post(
      `${configs.api}/loan-applications/easycredit/${id}/offer/save`,
      {
        integrationId: data.integrationId,
        resultId: data.resultId,
        offerNumber: data.offerNumber,
        importExportId: data?.importExportId,
        offer: data?.offer
      },

      options
    )
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * GET:  Easycredit  caseId saved offer api
 *
 */
export const easyCreditSavedOffer = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/loan-applications/easycredit/${id}/fetch-saved-offers`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * GET:   caseId saved offer api
 *
 */
export const savedOffer = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .get(`${configs.api}/loan-applications/${id}/offers/saved`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
/*
 *
 *
 * DELETE:   caseId saved offer api
 *
 */
export const deleteSavedOffer = (offerId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };
  return api
    .delete(`${configs.api}/loan-applications/offers/${offerId}/delete`, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Offers:  get calculation caseId offer api
 *
 */
export const calculationOfferApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  let url;
  if (data?.offerId) {
    url = `${configs.api}/loan-applications/${id}/offers/calculation?offerId=${data?.offerId}`;
  } else {
    url = `${configs.api}/loan-applications/${id}/offers/calculation?integrationId=${data?.integrationId}&caseId=${data?.caseId}&offerListId=${data.offerListId}&offerNumber=${data?.offerNumber}`;
  }

  return api
    .get(url, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Offers:  get repayment api caseId offer api
 *
 */
export const repaymentOfferApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  let url;
  if (data?.offerId) {
    url = `${configs.api}/loan-applications/${id}/offers/repayments?offerId=${data?.offerId}`;
  } else {
    url = `${configs.api}/loan-applications/${id}/offers/repayments?integrationId=${data?.integrationId}&caseId=${data?.caseId}&offerListId=${data.offerListId}&offerNumber=${data?.offerNumber}`;
  }

  return api
    .get(url, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Offers:  get repayment api caseId offer api
 *
 */
export const getCompanies = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/get-companies`;

  return api
    .get(url, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/*
 *
 *
 * Offers:  get repayment api caseId offer api
 *
 */
export const approveCompany = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/company-approval`;

  return api
    .post(url, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const companyTreeApi = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/company/tree`;

  return api
    .get(url, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const completeOnboarding = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/onboarding/complete`;

  return api
    .post(url, {}, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const generateSignedUrl = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/aws/s3/signed-url`;

  return api
    .post(url, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const uploadViaSignedUrl = (data) => {
  const options = {
    headers: {
      'Content-Type': data.contentType
    }
  };

  const url = data?.url;

  return publicAxios
    .put(url, data.file, options)
    .then((res) => res)
    .catch((err) => err.response);
};
export const createCompanyUserApi = (data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/company-user/create`;

  return api
    .post(url, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const removeCompanyUserApi = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/company-user/${id}/delete`;

  return api
    .delete(url, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const updateCompanyUserApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/company-user/${id}/update`;

  return api
    .post(url, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const getCompanyUserListApi = () => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/company-user/list`;

  return api
    .get(url, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const postParticipantsApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/documents/${id}/participants/add`;

  return api
    .post(url, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const getParticipantsApi = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/documents/${id}/participants`;

  return api
    .get(url, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const moveDocToCustomerApi = (loanAppId, slotId, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/documents/${loanAppId}/document/${slotId}/move/customer`;

  return api
    .post(url, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const moveCaseDocsToCustomerApi = (loanAppId, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/loan-applications/${loanAppId}/case-document/move`;

  return api
    .post(url, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const exportEasyBaufiToEasyCreditApi = (loanAppId, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/loan-applications/${loanAppId}/export/baufi-credit`;

  return api
    .post(url, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const exportEasyCreditToEasyBaufiApi = (loanAppId, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/loan-applications/${loanAppId}/export/credit-baufi`;

  return api
    .post(url, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const uploadDocumentEP2Api = (loanAppId, offerId, slotId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/documents/${loanAppId}/document/ep2-upload`;
  let data = {
    offerId: offerId,
    documentSlotId: slotId
  };

  return api
    .post(url, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const getUserSessionApi = (params = {}) => {
  const options = {
    params,
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/active-session`;

  return api
    .get(url, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};
export const destorySessionApi = (deviceId) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/active-session/${deviceId}/destory`;

  return api
    .get(url, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const getJourneyApi = (id) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/user/${id}/journey`;

  return api
    .get(url, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const updatePartnerOnaboardingProfile = (id, data) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
      // Authorization: `Bearer ${LocalServices.getServices('token')}`
    }
  };

  const url = `${configs.api}/partners/${id}/onboarding/profile/update`;

  return api
    .post(url, data, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

export const openIbanApi = (iban) => {
  const options = {
    headers: {
      'Content-Type': 'application/json'
    },
    withCredentials: false
  };

  const url = `https://openiban.com/validate/${iban}?validateBankCode=true&getBIC=true`;

  return api
    .get(url, options)
    .then((res) => res.data)
    .catch((err) => err.response);
};

function getFileNameFromDisposition(header) {
  if (!header) return 'download.pdf';
  const match = header.match(/filename="(.+)"/);

  return match ? match[1] : 'download.pdf';
}


/**
 * EP2-Anträge der Vorgänge dieses Falls (Status beider Seiten, Sachbearbeiter
 * und die Angebotsnummer des Antrags) — Next-Route /api/ep2/antraege/{caseId},
 * Quelle src/server/ep2/antraege.js.
 */
export const getEp2AntraegeApi = (id) => {

   const url = `${configs.api}/pro/ep2/antraege/${id}`;

  return api
    .get(url)
    .then((res) => res.data)
    .catch((err) => err.response);
};

/**
 * Gelernte Bank-Ansprechpartner aus der Bibi-Wissensdatenbank (typ 'kontakt',
 * z. B. Kreditsachbearbeiter aus EP2-Anträgen) — nur der jeweils aktuelle
 * Stand je Schlüssel. Speist die Kontaktauswahl der Direkteinreichung.
 */
export const getBibiKontakteApi = () => {
  return api
    .get(
      `${window.location.origin}/api/bibi/wissen?typ=kontakt&tags=ansprechpartner&nurAktuell=1&limit=500`
    )
    .then((res) => res.data)
    .catch((err) => err.response);
};