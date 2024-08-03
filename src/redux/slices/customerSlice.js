import { createSlice } from '@reduxjs/toolkit';

const customerSlice = createSlice({
  name: 'customer',
  initialState: {
    loading: false,
    value: null,
    customer: {}
  },
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setCustomer: (state, action) => {
      state.value = action.payload;
    },
    setSingleCustomer: (state, action) => {
      state.customer = { ...action.payload };
    }
  }
});

export const { setCustomer, setSingleCustomer, setLoading } = customerSlice.actions;
export default customerSlice.reducer;
