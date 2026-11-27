"use client";

import { Suspense } from "react";
import Home from "@components/Pages/Home";
import Navbar from "@components/Layout/Navbar";
import Footer from "@components/Layout/Footer";
import Heading from "./utils/Heading";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Heading
        title="Pshop | Your Online Shopping Store"
        description="Welcome back to Pshop, your online shopping marketplace, manage orders, track deliveries, and enjoy a seamless online shopping experience."
        keywords="Pshop, online shopping, ecommerce store, shop online, buy products online, shopping deals, product marketplace, order tracking, secure online shopping"
      />
      <div>
        <Navbar activeHeading={1} />
        <Home />
        <Footer />
      </div>
    </Suspense>
  );
}
