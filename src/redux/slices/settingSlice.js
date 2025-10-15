import { createSlice } from '@reduxjs/toolkit';
import { set } from 'lodash';

const settingsSlice = createSlice({
  name: 'settings',
  initialState: {
    fetchLoading: true,
    actionLoading: false,
    settings: {
      procheck24Key: '',
      procheck24KeyStatus: false
    }
  },
  reducers: {
    setFetchLoading: (state, action) => {
      state.fetchLoading = action.payload;
    },
    setActionLoading: (state, action) => {
      state.actionLoading = action.payload;
    },
    setSettings: (state, action) => {
      state.settings = { ...state.settings, ...action.payload };
    }
  }
});

export const { setFetchLoading, setActionLoading, setSettings } = settingsSlice.actions;
export default settingsSlice.reducer;
