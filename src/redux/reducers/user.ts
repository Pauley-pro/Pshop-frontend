import { createReducer } from "@reduxjs/toolkit";

const initialState: any = {
  isAuthenticated: false,
};

export const userReducer = createReducer(initialState, {
  LoadUserRequest: (state) => {
    state.error = null;
    state.loading = true;
  },
  LoadUserSuccess: (state, action) => {
    state.error = null;
    state.isAuthenticated = true;
    state.loading = false;
    state.user = action.payload;
  },
  LoadUserFail: (state, action) => {
    state.loading = false;
    state.error = action.payload;
    state.isAuthenticated = false;
  },
  LogoutUserSuccess: (state) => {
    state.loading = false;
    state.error = null;
    state.isAuthenticated = false;
    state.user = null;
  },

  // update user information
  updateUserInfoRequest: (state) => {
    state.error = null;
    state.loading = true;
  },
  updateUserInfoSuccess: (state, action) => {
    state.error = null;
    state.loading = false;
    state.user = action.payload;
  },
  updateUserInfoFailed: (state, action) => {
    state.loading = false;
    state.error = action.payload;
  },

  // update user address
  updateUserAddressRequest: (state) => {
    state.error = null;
    state.addressloading = true;
  },
  updateUserAddressSuccess: (state, action) => {
    state.error = null;
    state.addressloading = false;
    state.successMessage = action.payload.successMessage;
    state.user = action.payload.user;
  },
  updateUserAddressFailed: (state, action) => {
    state.addressloading = false;
    state.error = action.payload;
  },

  // delete user address
  deleteUserAddressRequest: (state) => {
    state.error = null;
    state.addressloading = true;
  },
  deleteUserAddressSuccess: (state, action) => {
    state.error = null;
    state.addressloading = false;
    state.successMessage = action.payload.successMessage;
    state.user = action.payload.user;
  },
  deleteUserAddressFailed: (state, action) => {
    state.addressloading = false;
    state.error = action.payload;
  },

  // get all users --- admin
  getAllUsersRequest: (state) => {
    state.error = null;
    state.usersLoading = true;
  },
  getAllUsersSuccess: (state,action) => {
    state.error = null;
    state.usersLoading = false;
    state.users = action.payload;
  },
  getAllUsersFailed: (state,action) => {
    state.usersLoading = false;
    state.error = action.payload;
  },
  clearErrors: (state) => {
    state.error = null;
  },
  clearMessages: (state) => {
    state.successMessage = null;
  },
});
