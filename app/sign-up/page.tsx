"use client";

import { Suspense } from "react";
import SignUp from "@components/Auth/SignUp";
import Heading from "@/utils/Heading";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Heading
        title="Sign Up for Pshop | Your Online Shopping Store"
        description="Create a new Pshop account to access exclusive deals, manage your shopping cart, and enjoy a personalized online shopping experience."
        keywords="Pshop, online shopping, ecommerce store, shop online, buy products online, shopping deals, product marketplace, order tracking, secure online shopping"
      />
      <SignUp />
    </Suspense>
  );
}
