// store.js
import { configureStore } from '@reduxjs/toolkit';
import { combineReducers } from 'redux';
import { createWrapper } from 'next-redux-wrapper';
import customerSilce from './slices/customerSlice';

const rootReducer = combineReducers({
  customer: customerSilce
  // Add other slices here
});

export const makeStore = () =>
  configureStore({
    reducer: rootReducer
  });

export const reduxWrapper = createWrapper(makeStore);
