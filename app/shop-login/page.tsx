"use client";

import { Suspense } from "react";
import ShopLogin from "@components/Auth/ShopLogin";
import Heading from "@/utils/Heading";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Heading
        title="Login to Pshop store | Your Online Shopping Store"
        description="Log in to your Pshop store to sell your favorite products, manage orders, track deliveries, and enjoy a seamless online selling experience."
        keywords="Pshop, online shopping, ecommerce store, shop online, buy products online, shopping deals, product marketplace, order tracking, secure online shopping"
      />
      <ShopLogin />
    </Suspense>
  );
}
