import { createSlice } from '@reduxjs/toolkit';
import { set } from 'lodash';

const documentSlice = createSlice({
  name: 'documents',
  initialState: {
    uploadedDocument: [],
    pageDocuments: [],
    fileUploaded: false,
    loading: {
      upload: false,
      fetch: false
    },
    editSlot: null,
    addNewSlot: null
  },
  reducers: {
    setUploadLoading: (state, action) => {
      state.loading.upload = action.payload;
    },
    setFetchLoading: (state, action) => {
      state.loading.fetch = action.payload;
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
    }
  }
});

export const {
  setUploadLoading,
  setFetchLoading,
  setUploadedDocument,
  setFileUploaded,
  setPageDocuments,
  setEditSlot,
  setAddNewSlot
} = documentSlice.actions;
export default documentSlice.reducer;
