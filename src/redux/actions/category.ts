import axios from "axios";
import { server } from "@/lib/server";

// get all categories (public)
export const getAllCategories = () => async (dispatch: any) => {
  try {
    dispatch({
      type: "getAllCategoriesRequest",
    });

    const { data } = await axios.get(`${server}/category/get-all-categories`);

    dispatch({
      type: "getAllCategoriesSuccess",
      payload: data.categories,
    });
  } catch (error: any) {
    dispatch({
      type: "getAllCategoriesFailed",
      payload: error?.response?.data?.message ?? "Failed to load categories",
    });
  }
};

// create category (admin)
export const createCategory =
  (title: string, subTitle: string, image: any) => async (dispatch: any) => {
    try {
      dispatch({
        type: "categoryCreateRequest",
      });

      const { data } = await axios.post(
        `${server}/category/create-category`,
        { title, subTitle, image },
        { withCredentials: true }
      );

      dispatch({
        type: "categoryCreateSuccess",
        payload: data.category,
      });
    } catch (error: any) {
      dispatch({
        type: "categoryCreateFail",
        payload: error?.response?.data?.message ?? "Failed to create category",
      });
    }
  };

// update category (admin)
export const updateCategory =
  (id: string, title: string, subTitle: string, image: any) =>
  async (dispatch: any) => {
    try {
      dispatch({
        type: "categoryUpdateRequest",
      });

      const { data } = await axios.put(
        `${server}/category/update-category/${id}`,
        { title, subTitle, image },
        { withCredentials: true }
      );

      dispatch({
        type: "categoryUpdateSuccess",
        payload: data.category,
      });
    } catch (error: any) {
      dispatch({
        type: "categoryUpdateFail",
        payload: error?.response?.data?.message ?? "Failed to update category",
      });
    }
  };

// delete category (admin)
export const deleteCategory = (id: string) => async (dispatch: any) => {
  try {
    dispatch({
      type: "deleteCategoryRequest",
    });

    const { data } = await axios.delete(
      `${server}/category/delete-category/${id}`,
      { withCredentials: true }
    );

    dispatch({
      type: "deleteCategorySuccess",
      payload: data.message,
    });
  } catch (error: any) {
    dispatch({
      type: "deleteCategoryFailed",
      payload: error?.response?.data?.message ?? "Failed to delete category",
    });
  }
};
