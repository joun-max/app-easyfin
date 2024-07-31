import { configureStore } from '@reduxjs/toolkit';
import customerReducer from './slices/customerSlice';

const Store = configureStore({
  reducer: {
    customer: customerReducer
  }
});

export default Store;
