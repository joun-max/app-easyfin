import { createSlice } from '@reduxjs/toolkit';
import { set } from 'lodash';

const documentSlice = createSlice({
  name: 'documents',
  initialState: {
    easyDocLoading: true,
    easyDocsError: {},
    uploadedDocument: [],
    pageDocuments: [],
    archiveDocuments: [],
    documentList: [],
    participantsList: [],
    fileUploaded: false,
    documentListLoading: true,
    customerDetails: null,
    activeCustomerDocument: null,
    rolesModal: false,
    loading: {
      upload: false,
      fetch: false,
      participantFetch: false,
      historyFetch: false
    },
    bankReqiredCount: {
      confirmed: 0,
      total: 0
    },
    docListCount: {
      total: 0,
      approved: 0,
      rejected: 0
    },
    editSlot: null,
    addNewSlot: null
  },
  reducers: {
    setEasyDocLoading: (state, action) => {
      state.easyDocLoading = action.payload;
    },
    setEasyDocsError: (state, action) => {
      state.easyDocsError = action.payload;
    },
    setCustomerDetails: (state, action) => {
      state.customerDetails = action.payload;
    },
    setActiveCustomerDocument: (state, action) => {
      state.activeCustomerDocument = action.payload;
    },
    setUploadLoading: (state, action) => {
      state.loading.upload = action.payload;
    },
    setFetchLoading: (state, action) => {
      state.loading.fetch = action.payload;
    },
    setParticipantLoading: (state, action) => {
      state.loading.participantFetch = !state.loading.participantFetch;
    },
    setHistoryFetch: (state, action) => {
      state.loading.historyFetch = !state.loading.historyFetch;
    },
    incrementConfirmBank: (state, action) => {
      state.bankReqiredCount.confirmed += action.payload;
    },
    decrementConfirmBank: (state, action) => {
      state.bankReqiredCount.confirmed -= action.payload;
    },
    setBankReqiredCount: (state, action) => {
      state.bankReqiredCount = action.payload;
    },
    setDocListCount: (state, action) => {
      state.docListCount = action.payload;
    },
    incrementTotalDocCount: (state, action) => {
      state.docListCount.total += action.payload;
    },
    decrementTotalDocCount: (state, action) => {
      state.docListCount.total -= action.payload;
    },
    incrementApprovedDocCount: (state, action) => {
      state.docListCount.approved += action.payload;
    },
    decrementApprovedDocCount: (state, action) => {
      state.docListCount.approved -= action.payload;
    },
    incrementRejectedDocCount: (state, action) => {
      state.docListCount.rejected += action.payload;
    },
    decrementRejectedDocCount: (state, action) => {
      state.docListCount.rejected -= action.payload;
    },
    setUploadedDocument: (state, action) => {
      state.uploadedDocument = action.payload;
    },
    setPageDocuments: (state, action) => {
      state.pageDocuments = action.payload;
    },
    setFileUploaded: (state, action) => {
      state.fileUploaded = !state.fileUploaded;
    },
    setEditSlot: (state, action) => {
      state.editSlot = action.payload;
    },
    setAddNewSlot: (state, action) => {
      state.addNewSlot = action.payload;
    },
    setDocumentListLoading: (state, action) => {
      state.documentListLoading = action.payload;
    },
    setArchievDocuments: (state, action) => {
      state.archiveDocuments = action.payload;
    },
    setDocumentList: (state, action) => {
      state.documentList = action.payload;
    },
    setParticipantsList: (state, action) => {
      state.participantsList = action.payload;
    },
    setRolesModal: (state, acttion) => {
      state.rolesModal = acttion.payload;
    }
  }
});

export const {
  setEasyDocLoading,
  setEasyDocsError,
  setUploadLoading,
  setFetchLoading,
  setParticipantLoading,
  setHistoryFetch,
  setUploadedDocument,
  setFileUploaded,
  setPageDocuments,
  setEditSlot,
  setAddNewSlot,
  setDocumentListLoading,
  setArchievDocuments,
  setBankReqiredCount,
  incrementConfirmBank,
  decrementConfirmBank,
  setDocListCount,
  incrementTotalDocCount,
  decrementTotalDocCount,
  incrementApprovedDocCount,
  decrementApprovedDocCount,
  incrementRejectedDocCount,
  decrementRejectedDocCount,
  setCustomerDetails,
  setActiveCustomerDocument,
  setDocumentList,
  setParticipantsList,
  setRolesModal
} = documentSlice.actions;
export default documentSlice.reducer;
