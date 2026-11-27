import { createReducer } from "@reduxjs/toolkit";

const initialState: any = {
  isLoading: true,
  categories: [],
};

export const categoryReducer = createReducer(initialState, {
  // get all categories
  getAllCategoriesRequest: (state) => {
    state.error = null;
    state.isLoading = true;
  },
  getAllCategoriesSuccess: (state, action) => {
    state.error = null;
    state.isLoading = false;
    state.categories = action.payload;
  },
  getAllCategoriesFailed: (state, action) => {
    state.isLoading = false;
    state.error = action.payload;
  },

  // create category
  categoryCreateRequest: (state) => {
    state.error = null;
    state.isLoading = true;
  },
  categoryCreateSuccess: (state, action) => {
    state.error = null;
    state.isLoading = false;
    state.category = action.payload;
    state.success = true;
  },
  categoryCreateFail: (state, action) => {
    state.isLoading = false;
    state.error = action.payload;
    state.success = false;
  },

  // update category
  categoryUpdateRequest: (state) => {
    state.error = null;
    state.isLoading = true;
  },
  categoryUpdateSuccess: (state, action) => {
    state.error = null;
    state.isLoading = false;
    state.category = action.payload;
    state.success = true;
  },
  categoryUpdateFail: (state, action) => {
    state.isLoading = false;
    state.error = action.payload;
    state.success = false;
  },

  // delete category
  deleteCategoryRequest: (state) => {
    state.error = null;
    state.isLoading = true;
  },
  deleteCategorySuccess: (state, action) => {
    state.error = null;
    state.isLoading = false;
    state.message = action.payload;
  },
  deleteCategoryFailed: (state, action) => {
    state.isLoading = false;
    state.error = action.payload;
  },

  clearErrors: (state) => {
    state.error = null;
  },
  clearMessages: (state) => {
    state.message = null;
    state.success = false;
  },
});
