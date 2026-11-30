"use client";

import React, { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Store from "@/redux/store";
import { loadSeller, loadUser } from "@/redux/actions/user";
import { getAllProducts } from "@/redux/actions/product";
import { getAllEvents } from "@/redux/actions/event";
import { getAllCategories } from "@/redux/actions/category";
import axios from "axios";
import { server } from "@/lib/server";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [stripeApiKey, setStripeApiKey] = useState<string>("");

  async function getStripeApiKey() {
    try {
      const { data } = await axios.get(`${server}/payment/stripeapikey`);
      setStripeApiKey(data.stripeApikey);
    } catch {
      // payments optional at boot
    }
  }

  useEffect(() => {
    Store.dispatch(loadUser() as any);
    Store.dispatch(loadSeller() as any);
    Store.dispatch(getAllProducts() as any);
    Store.dispatch(getAllEvents() as any);
    Store.dispatch(getAllCategories() as any);
    getStripeApiKey();
  }, []);

  const content = (
    <>
      {children}
      <ToastContainer
        position="top-center"
        style={{ zIndex: 30000 }}
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
    </>
  );

  if (stripeApiKey) {
    return (
      <Provider store={Store}>
        <Elements stripe={loadStripe(stripeApiKey)}>{content}</Elements>
      </Provider>
    );
  }

  return <Provider store={Store}>{content}</Provider>;
}
