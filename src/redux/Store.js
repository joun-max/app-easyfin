// store.js
import { configureStore } from '@reduxjs/toolkit';
import { combineReducers } from 'redux';
import { createWrapper } from 'next-redux-wrapper';
import customerSilce from './slices/customerSlice';
import documentSlice from './slices/documentSlice';
import settingsSlice from './slices/settingSlice';

const rootReducer = combineReducers({
  customer: customerSilce,
  document: documentSlice,
  settings: settingsSlice
  // Add other slices here
});

export const makeStore = () =>
  configureStore({
    reducer: rootReducer
  });

export const reduxWrapper = createWrapper(makeStore);
