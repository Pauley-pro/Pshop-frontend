import axios from "axios";
import { server } from "@/lib/server";

// create product
export const createProduct = (productData: Record<string, unknown>) =>
  async (dispatch: any) => {
    try {
      dispatch({
        type: "productCreateRequest",
      });

      const { data } = await axios.post(
        `${server}/product/create-product`,
        productData,
        { withCredentials: true }
      );
      dispatch({
        type: "productCreateSuccess",
        payload: data.product,
      });
    } catch (error: any) {
      dispatch({
        type: "productCreateFail",
        payload:
          error?.response?.data?.message ||
          error?.message ||
          "Unable to create product. Please try again.",
      });
    }
  };

// get All Products of a shop
export const getAllProductsShop = (id) => async (dispatch) => {
  try {
    dispatch({
      type: "getAllProductsShopRequest",
    });

    const { data } = await axios.get(
      `${server}/product/get-all-products-shop/${id}`
    );
    dispatch({
      type: "getAllProductsShopSuccess",
      payload: data.products,
    });
  } catch (error) {
    dispatch({
      type: "getAllProductsShopFailed",
      payload: error.response.data.message,
    });
  }
};

// delete product of a shop
export const deleteProduct = (id) => async (dispatch) => {
  try {
    dispatch({
      type: "deleteProductRequest",
    });

    const { data } = await axios.delete(
      `${server}/product/delete-shop-product/${id}`,
      {
        withCredentials: true,
      }
    );

    dispatch({
      type: "deleteProductSuccess",
      payload: data.message,
    });
    return data;
  } catch (error) {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      "Unable to delete product. Please try again.";
    dispatch({
      type: "deleteProductFailed",
      payload: message,
    });
    throw new Error(message);
  }
};

// get all products
export const getAllProducts = () => async (dispatch) => {
  try {
    dispatch({
      type: "getAllProductsRequest",
    });

    const { data } = await axios.get(`${server}/product/get-all-products`);
    dispatch({
      type: "getAllProductsSuccess",
      payload: data.products,
    });
  } catch (error) {
    dispatch({
      type: "getAllProductsFailed",
      payload: error.response.data.message,
    });
  }
};

// Fetch products ranked by real sales, ratings, and recency.
export const getTrendingProducts = () => async (dispatch) => {
  try {
    dispatch({ type: "getTrendingProductsRequest" });

    const { data } = await axios.get(`${server}/product/get-trending-products`);

    dispatch({
      type: "getTrendingProductsSuccess",
      payload: data.products,
    });
  } catch (error) {
    dispatch({
      type: "getTrendingProductsFailed",
      payload: error.response?.data?.message,
    });
  }
};
