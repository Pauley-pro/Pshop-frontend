import { createReducer } from "@reduxjs/toolkit";

const initialState: any = {
  isLoading: true,
};

export const sellerReducer = createReducer(initialState, {
  LoadSellerRequest: (state) => {
    state.error = null;
    state.isLoading = true;
  },
  LoadSellerSuccess: (state, action) => {
    state.error = null;
    state.isSeller = true;
    state.isLoading = false;
    state.seller = action.payload;
  },
  LoadSellerFail: (state, action) => {
    state.isLoading = false;
    state.error = action.payload;
    state.isSeller = false;
  },
  LogoutSellerSuccess: (state) => {
    state.isLoading = false;
    state.error = null;
    state.isSeller = false;
    state.seller = null;
  },

  // get all sellers ---admin
  getAllSellersRequest: (state) => {
    state.error = null;
    state.isLoading = true;
  },
  getAllSellersSuccess: (state, action) => {
    state.error = null;
    state.isLoading = false;
    state.sellers = action.payload;
  },
  getAllSellerFailed: (state, action) => {
    state.isLoading = false;
    state.error = action.payload;
  },
  clearErrors: (state) => {
    state.error = null;
  },
});
