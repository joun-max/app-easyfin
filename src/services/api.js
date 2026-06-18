import api from '@/libs/axios';
import LocalServices from '@/services/LocalServices';

export const getCustomerData = async (caseId) => {
  try {
    const response = await api.get(`/loan-applications/${caseId}/customer`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });
    return {
      data: response.data,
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

export const uploadFileToCaseId = async (caseid, formData) => {
  try {
    const response = await api.post(`/documents/${caseid}/upload-doc-case`, formData, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });
    return {
      data: response.data,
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
export const getSlotCatogories = async (companyid) => {
  try {
    const response = await api.get(`/documents/slot-categories`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });
    return {
      data: response.data,
      error: null
    };
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Unknown error';

    // Optional: log it, or send to Sentry, etc.
    // console.error('getAllModules failed:', message);

    return {
      data: null,
      error: {
        status: error.response?.status || 500,
        message
      }
    };
  }
};
export const getCustomerDucumentList = async (caseid, data) => {
  try {
    let url;
    if (data?.offerId) {
      url = `/documents/${caseid}/customer-slot-group?offerId=${data.offerId}`;
    } else {
      url = `/documents/${caseid}/customer-slot-group?integrationId=${data?.integrationId}&caseId=${data?.caseId}&offerListId=${data?.offerListId}&offerNumber=${data?.offerNumber}`;
    }

    const response = await api.get(url, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });

    return {
      data: response.data,
      error: null
    };
  } catch (error) {
    const message =
      error?.response?.data?.message || error?.response?.data?.error?.code || 'Unknown error';

    // Optional: log it, or send to Sentry, etc.
    // console.error('getAllModules failed:', message);

    return {
      data: null,
      error: {
        status: error.response?.status || 500,
        message
      }
    };
  }
};

export const getDocumentById = async (slotId, caseId) => {
  try {
    const response = await api.get(
      `/documents/${caseId}/customer-document-slot/${slotId}/pages`,

      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${LocalServices.getServices('token')}`
        }
      }
    );
    return {
      data: response.data,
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
export const getUncategoryDocument = async (documentId, caseId) => {
  try {
    const response = await api.get(
      `/documents/${caseId}/uncategory-document/${documentId}/pages`,

      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${LocalServices.getServices('token')}`
        }
      }
    );
    return {
      data: response.data,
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

export const setCustomerSlotGroup = async (caseId, list) => {
  try {
    const response = await api.post(
      `/documents/customer-slot-group/edit`,
      {
        caseId: caseId,
        groupList: list
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${LocalServices.getServices('token')}`
        }
      }
    );
    return {
      data: response.data,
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

// Document slot creation on drop
export const createDocumentSlot = async (caseId, data) => {
  try {
    const response = await api.post(
      `/documents/update-document-slot`,
      {
        caseId,
        data
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${LocalServices.getServices('token')}`
        }
      }
    );
    return {
      data: response.data,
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

export const createEp2DocumentSlot = async (caseId, data) => {
  try {
    const response = await api.post(
      `/documents/ep2/update-document-slot`,
      {
        caseId,
        data
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${LocalServices.getServices('token')}`
        }
      }
    );
    return {
      data: response.data,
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
// Document slot updates
export const editDocumentSlot = async (id, data) => {
  try {
    const response = await api.patch(
      `/documents/document-slot/${id}/edit`,
      {
        ...data
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${LocalServices.getServices('token')}`
        }
      }
    );
    return {
      data: response.data,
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
// Document slot updates
export const uploadActionFile = async (id, data) => {
  try {
    const response = await api.post(`/documents/document-slot/${id}/upload-sample`, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });
    return {
      data: response.data,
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
// Document slot delete
export const deleteSlotDocument = async (id) => {
  try {
    const response = await api.delete(`/documents/document-slot/${id}/delete`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });
    return {
      data: response.data,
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

// Document slot page delete
export const deleteSlotDocumentPage = async (id) => {
  try {
    const response = await api.delete(`/documents/document-slot/page/${id}/delete`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });
    return {
      data: response.data,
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

// Document slot  atttachment delete
export const deleteSlotDocumentAttachment = async (id) => {
  try {
    const response = await api.delete(`/documents/document-slot/${id}/delete-action-file`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });
    return {
      data: response.data,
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
// Getting document pages which are not attached to documentSlots
export const getDocumentWithoutSlot = async (caseid) => {
  try {
    const response = await api.get(`/documents/${caseid}/upload-doc-case`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });
    return {
      data: response.data,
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

// moving document  to documentSlots
export const saveDropedDocument = async (caseid, data) => {
  try {
    const response = await api.post(`/documents/${caseid}/add-doc-slot`, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });
    return {
      data: response.data,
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

// moving document  to documentSlots
export const rotateDocumentPage = async (documentPageId, data) => {
  try {
    const response = await api.post(`/documents/document-page/${documentPageId}/rotate`, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });
    return {
      data: response.data,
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

// doc pages sorting

export const setSortingOfDocPages = async (caseId, data) => {
  try {
    const response = await api.post(
      `/documents/customer-document-page/sorting`,
      {
        caseId: caseId,
        data
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${LocalServices.getServices('token')}`
        }
      }
    );
    return {
      data: response.data,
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
// doc slots sorting

export const setSortingOfDocSlots = async (caseId, data) => {
  try {
    const response = await api.post(
      `/documents/customer-document-slots/sorting`,
      {
        caseId: caseId,
        data
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${LocalServices.getServices('token')}`
        }
      }
    );
    return {
      data: response.data,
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

// Save rotated image
export const uploadRotatedImage = async (id, data) => {
  try {
    const response = await api.post(`/documents/document-page/${id}/rotate-image-upload`, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });
    return {
      data: response.data,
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

// Upload file into Document slot
export const uploadSlotDocumentApi = async (caseid, slotid, data) => {
  try {
    const response = await api.post(
      `/documents/${caseid}/document-slot/${slotid}/upload-file`,
      data,
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${LocalServices.getServices('token')}`
        }
      }
    );
    return {
      data: response.data,
      error: null
    };
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Unknown error';

    // Optional: log it, or send to Sentry, etc.

    return {
      data: null,
      error: {
        status: error.response?.status || 500,
        message
      }
    };
  }
};

// download single page pdf
export const downloadPageApi = async (pageid) => {
  try {
    const response = await api.get(`/documents/page/${pageid}/download-pdf`, {
      responseType: 'blob', // This is crucial
      headers: {
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });

    return {
      data: response.data,
      fileName: getFileNameFromDisposition(response.headers['Content-Disposition']),
      error: null
    };
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Unknown error';

    return {
      data: null,
      error: {
        status: error.response?.status || 500,
        message
      }
    };
  }
};

function getFileNameFromDisposition(header) {
  if (!header) return 'download.pdf';
  const match = header.match(/filename="(.+)"/);

  return match ? match[1] : 'download.pdf';
}

// download single document slot pdf
export const downloadDocumentSlotApi = async (caseid, slotid, fileName) => {
  try {
    const response = await api.post(
      `/documents/${caseid}/document-slot/${slotid}/download-pdf`,
      { fileName },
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

// download case documents
export const downloadCaseDocumentApi = async (caseid) => {
  try {
    const response = await api.get(`/documents/${caseid}/download-pdf`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });

    return {
      data: response.data,
      error: null
    };
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Unknown error';

    // Optional: log it, or send to Sentry, etc.

    return {
      data: null,
      error: {
        status: error.response?.status || 500,
        message
      }
    };
  }
};
export const downloadEp2CaseDocumentApi = async (id, data) => {
  try {
    let url = `/documents/${id}/ep2/download-pdf`;
    if (data?.offerId) {
      url = `/documents/${id}/ep2/download-pdf?offerId=${data.offerId}`;
    } else {
      url = `/documents/${id}/ep2/download-pdf?integrationId=${data.integrationId}&caseId=${data?.caseId}`;
    }
    const response = await api.get(url, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });

    return {
      data: response.data,
      error: null
    };
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Unknown error';

    // Optional: log it, or send to Sentry, etc.

    return {
      data: null,
      error: {
        status: error.response?.status || 500,
        message
      }
    };
  }
};

// SEND EMAIL TO CUSTOMER
export const sendEmail = async (caseid, data) => {
  try {
    const response = await api.post(`/documents/${caseid}/sent-notification`, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });

    return {
      data: response.data,
      error: null
    };
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Unknown error';

    // Optional: log it, or send to Sentry, etc.
    return {
      data: null,
      error: {
        status: error.response?.status || 500,
        message
      }
    };
  }
};

export const sendEmailViaTemplate = async (caseid, data) => {
  try {
    const response = await api.post(`/documents/${caseid}/sent-mail-notification`, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });

    return {
      data: response.data,
      error: null
    };
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Unknown error';

    // Optional: log it, or send to Sentry, etc.
    return {
      data: null,
      error: {
        status: error.response?.status || 500,
        message
      }
    };
  }
};
export const getEmailHistoryApi = async (caseid) => {
  try {
    const response = await api.get(`/documents/${caseid}/mail-notification-history`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });

    return {
      data: response.data,
      error: null
    };
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Unknown error';

    // Optional: log it, or send to Sentry, etc.
    return {
      data: null,
      error: {
        status: error.response?.status || 500,
        message
      }
    };
  }
};

// Fetch bank document list of caseID
export const fetchBankDocumentsList = async (caseid, data) => {
  let url;
  if (data?.offerId) {
    url = `/documents/${caseid}/bank-required-documents?offerId=${data?.offerId}`;
  } else {
    url = `/documents/${caseid}/bank-required-documents?integrationId=${data?.integrationId}&caseId=${data?.caseId}&offerNumber=${data?.offerNumber}&offerListId=${data?.offerListId}`;
  }
  try {
    const response = await api.get(url, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });

    return {
      data: response.data,
      error: null
    };
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Unknown error';

    // Optional: log it, or send to Sentry, etc.
    return {
      data: null,
      error: {
        status: error.response?.status || 500,
        message
      }
    };
  }
};

// Fetch bank document status change
export const postBankDocumentsStatus = async (offerId, data) => {
  let url;

  url = `/documents/${offerId}/bank-documents/status`;

  try {
    const response = await api.post(url, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });

    return {
      data: response.data,
      error: null
    };
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Unknown error';

    // Optional: log it, or send to Sentry, etc.
    return {
      data: null,
      error: {
        status: error.response?.status || 500,
        message
      }
    };
  }
};

// Mover uploaded documents to diffrent slots   084669595
export const moveDocument = async (type, data) => {
  let url;
  if (type === 'slot') {
    url = `/documents/${data?.loanAppId}/slot/${data?.slotMoveFromId}/move-documents/${data?.slotToMoveId}`;
  } else {
    url =
      url = `/documents/${data?.loanAppId}/page/${data?.pageId}/move-page/${data?.slotToMoveId}`;
  }
  try {
    const response = await api.get(url, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });

    return {
      data: response.data,
      error: null
    };
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Unknown error';

    // Optional: log it, or send to Sentry, etc.
    return {
      data: null,
      error: {
        status: error.response?.status || 500,
        message
      }
    };
  }
};

// get archives
export const getArchiveDocuments = async (loanAppId) => {
  let url;

  url = `/documents/${loanAppId}/archive`;

  try {
    const response = await api.get(url, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });

    return {
      data: response.data,
      error: null
    };
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Unknown error';

    // Optional: log it, or send to Sentry, etc.
    return {
      data: null,
      error: {
        status: error.response?.status || 500,
        message
      }
    };
  }
};

// restore archives
export const restoreDocuments = async (loanAppId, restorePages) => {
  let url;

  url = `/documents/${loanAppId}/restore`;

  try {
    const response = await api.post(
      url,
      { restorePages },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${LocalServices.getServices('token')}`
        }
      }
    );

    return {
      data: response.data,
      error: null
    };
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Unknown error';

    // Optional: log it, or send to Sentry, etc.
    return {
      data: null,
      error: {
        status: error.response?.status || 500,
        message
      }
    };
  }
};

// delete all archives
export const removeArchives = async (loanAppId) => {
  let url;

  url = `/documents/${loanAppId}/archive/delete`;

  try {
    const response = await api.delete(url, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LocalServices.getServices('token')}`
      }
    });

    return {
      data: response.data,
      error: null
    };
  } catch (error) {
    const message = error?.response?.data?.message || error.message || 'Unknown error';

    // Optional: log it, or send to Sentry, etc.
    return {
      data: null,
      error: {
        status: error.response?.status || 500,
        message
      }
    };
  }
};
