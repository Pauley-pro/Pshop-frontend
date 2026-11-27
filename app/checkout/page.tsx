"use client";

import { Suspense } from "react";
import Checkout from "@components/Pages/Checkout";
import Header from "@components/Layout/Navbar";
import Footer from "@components/Layout/Footer";
import CheckoutSteps from "@components/Checkout/CheckoutSteps";
import Guard from "@/routes/ProtectedRoute";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Guard>
        <div>
                <Header />
                {/*
                <CheckoutSteps active={1} />
                */}
                <Checkout />
                <br />
                <br />
                <Footer />
            </div>
      </Guard>
    </Suspense>
  );
}
