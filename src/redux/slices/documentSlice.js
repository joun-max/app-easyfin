import { createSlice } from '@reduxjs/toolkit';
import { set } from 'lodash';

const documentSlice = createSlice({
  name: 'documents',
  initialState: {
    uploadedDocument: [],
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
    }
  }
});

export const { setUploadLoading, setFetchLoading, setUploadedDocument } = documentSlice.actions;
export default documentSlice.reducer;
