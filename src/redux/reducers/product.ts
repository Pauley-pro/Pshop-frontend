import { createReducer } from "@reduxjs/toolkit";

const initialState: any = {
  isLoading: true,
  allProductsLoaded: false,
  trendingProducts: [],
  trendingProductsLoaded: false,
};

export const productReducer = createReducer(initialState, {
  productCreateRequest: (state) => {
    state.error = null;
    state.isLoading = true;
    state.success = false;
    state.product = null;
  },
  productCreateSuccess: (state, action) => {
    state.error = null;
    state.isLoading = false;
    state.product = action.payload;
    state.success = true;
  },
  productCreateFail: (state, action) => {
    state.isLoading = false;
    state.error = action.payload;
    state.success = false;
  },

  // get all products of shop
  getAllProductsShopRequest: (state) => {
    state.error = null;
    state.isLoading = true;
  },
  getAllProductsShopSuccess: (state, action) => {
    state.error = null;
    state.isLoading = false;
    state.products = action.payload;
  },
  getAllProductsShopFailed: (state, action) => {
    state.isLoading = false;
    state.error = action.payload;
  },

  // delete product of a shop
  deleteProductRequest: (state) => {
    state.error = null;
    state.isLoading = true;
  },
  deleteProductSuccess: (state, action) => {
    state.error = null;
    state.isLoading = false;
    state.message = action.payload;
  },
  deleteProductFailed: (state, action) => {
    state.isLoading = false;
    state.error = action.payload;
  },

  // get all products
  getAllProductsRequest: (state) => {
    state.error = null;
    state.isLoading = true;
    state.allProductsLoaded = false;
  },
  getAllProductsSuccess: (state, action) => {
    state.error = null;
    state.isLoading = false;
    state.allProducts = action.payload;
    state.allProductsLoaded = true;
  },
  getAllProductsFailed: (state, action) => {
    state.isLoading = false;
    state.error = action.payload;
    state.allProductsLoaded = true;
  },

  getTrendingProductsRequest: (state) => {
    state.trendingProductsLoading = true;
    state.trendingProductsError = null;
  },
  getTrendingProductsSuccess: (state, action) => {
    state.trendingProducts = action.payload;
    state.trendingProductsLoaded = true;
    state.trendingProductsLoading = false;
    state.trendingProductsError = null;
  },
  getTrendingProductsFailed: (state, action) => {
    state.trendingProducts = [];
    state.trendingProductsLoaded = true;
    state.trendingProductsLoading = false;
    state.trendingProductsError = action.payload;
  },
  
  clearErrors: (state) => {
    state.error = null;
  },
});
