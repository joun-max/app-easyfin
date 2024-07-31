import { createSlice } from '@reduxjs/toolkit';

const customerSlice = createSlice({
  name: 'customer',
  initialState: {
    value: null,
    customer: {}
  },
  reducers: {
    setCustomer: (state, action) => {
      state.value = action.payload;
    },
    setSingleCustomer: (state, action) => {
      state.customer = { ...action.payload };
    }
  }
});

export const { setCustomer, setSingleCustomer } = customerSlice.actions;
export default customerSlice.reducer;
