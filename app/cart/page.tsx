"use client";

import Cart from "@components/Pages/Cart";
import Navbar from "@components/Layout/Navbar";
import Footer from "@components/Layout/Footer";

export default function RoutePage() {
  return (
      <div>
        <Navbar />
        <Cart />
        <Footer />
      </div>
  );
}
