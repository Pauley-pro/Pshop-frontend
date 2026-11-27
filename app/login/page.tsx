"use client";

import { Suspense } from "react";
import Login from "@components/Auth/Login";
import Heading from "@/utils/Heading";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Heading
        title="Login to Pshop | Your Online Shopping Store"
        description="Log in to your Pshop account to shop your favorite products, manage orders, track deliveries, and enjoy a seamless online shopping experience."
        keywords="Pshop, Pshop login, online shopping, ecommerce store, shop online, buy products online, shopping deals, product marketplace, order tracking, secure online shopping"
      />
      <Login />
    </Suspense>
  );
}
