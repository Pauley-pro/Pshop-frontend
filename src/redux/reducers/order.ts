import { createReducer } from "@reduxjs/toolkit";

const initialState: any = {
  isLoading: true,
};

export const orderReducer = createReducer(initialState, {
  // get all orders of user
  getAllOrdersUserRequest: (state) => {
    state.error = null;
    state.isLoading = true;
  },
  getAllOrdersUserSuccess: (state, action) => {
    state.error = null;
    state.isLoading = false;
    state.orders = action.payload;
  },
  getAllOrdersUserFailed: (state, action) => {
    state.isLoading = false;
    state.error = action.payload;
  },
  
  // get all orders of shop
  getAllOrdersShopRequest: (state) => {
    state.error = null;
    state.isLoading = true;
  },
  getAllOrdersShopSuccess: (state, action) => {
    state.error = null;
    state.isLoading = false;
    state.orders = action.payload;
  },
  getAllOrdersShopFailed: (state, action) => {
    state.isLoading = false;
    state.error = action.payload;
  },

  // get all orders for admin
  adminAllOrdersRequest: (state) => {
    state.error = null;
    state.adminOrderLoading = true;
  },
  adminAllOrdersSuccess: (state, action) => {
    state.error = null;
    state.adminOrderLoading = false;
    state.adminOrders = action.payload;
  },
  adminAllOrdersFailed: (state, action) => {
    state.adminOrderLoading = false;
    state.error = action.payload;
  },

  clearErrors: (state) => {
    state.error = null;
  },
});
