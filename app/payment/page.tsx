"use client";

import { Suspense } from "react";
import Payment from "@components/Pages/Payment";
import Header from "@components/Layout/Navbar";
import Footer from "@components/Layout/Footer";
import CheckoutSteps from "@components/Checkout/CheckoutSteps";
import Guard from "@/routes/ProtectedRoute";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Guard>
        <div className='w-full min-h-screen bg-[#f6f9fc]'>
               <Header />
               <br />
               <br />
               <CheckoutSteps active={2} />
               <Payment />
               <br />
               <br />
               <Footer />
            </div>
      </Guard>
    </Suspense>
  );
}
