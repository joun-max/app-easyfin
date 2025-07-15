import { createSlice } from '@reduxjs/toolkit';
import { set } from 'lodash';

const documentSlice = createSlice({
  name: 'documents',
  initialState: {
    uploadedDocument: [],
    fileUploaded: false,
    loading: {
      upload: false,
      fetch: false
    }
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
    setFileUploaded: (state, action) => {
      state.fileUploaded = !state.fileUploaded;
    }
  }
});

export const { setUploadLoading, setFetchLoading, setUploadedDocument, setFileUploaded } =
  documentSlice.actions;
export default documentSlice.reducer;
