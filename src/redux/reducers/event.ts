import { createReducer } from "@reduxjs/toolkit";

const initialState: any = {
  isLoading: true,
  allEventsLoaded: false,
};

export const eventReducer = createReducer(initialState, {
  eventCreateRequest: (state) => {
    state.error = null;
    state.isLoading = true;
  },
  eventCreateSuccess: (state, action) => {
    state.error = null;
    state.isLoading = false;
    state.event = action.payload;
    state.success = true;
  },
  eventCreateFail: (state, action) => {
    state.isLoading = false;
    state.error = action.payload;
    state.success = false;
  },

  // get all events of shop
  getAlleventsShopRequest: (state) => {
    state.error = null;
    state.isLoading = true;
  },
  getAlleventsShopSuccess: (state, action) => {
    state.error = null;
    state.isLoading = false;
    state.events = action.payload;
  },
  getAlleventsShopFailed: (state, action) => {
    state.isLoading = false;
    state.error = action.payload;
  },

  // delete event of a shop
  deleteeventRequest: (state) => {
    state.error = null;
    state.isLoading = true;
  },
  deleteeventSuccess: (state, action) => {
    state.error = null;
    state.isLoading = false;
    state.message = action.payload;
  },
  deleteeventFailed: (state, action) => {
    state.isLoading = false;
    state.error = action.payload;
  },

  // get all events 
  getAlleventsRequest: (state) => {
    state.error = null;
    state.isLoading = true;
    state.allEventsLoaded = false;
  },
  getAlleventsSuccess: (state, action) => {
    state.error = null;
    state.isLoading = false;
    state.allEvents = action.payload;
    state.allEventsLoaded = true;
  },
  getAlleventsFailed: (state, action) => {
    state.isLoading = false;
    state.error = action.payload;
    state.allEventsLoaded = true;
  },

  clearErrors: (state) => {
    state.error = null;
  },
});
