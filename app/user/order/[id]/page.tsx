"use client";

import { Suspense } from "react";
import OrderDetails from "@components/Pages/OrderDetails";
import Header from "@components/Layout/Navbar";
import Footer from "@components/Layout/Footer";
import Guard from "@/routes/ProtectedRoute";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Guard>
        <div>
                <Header />
                <OrderDetails />
                <Footer />
            </div>
      </Guard>
    </Suspense>
  );
}
