"use client";

import Wishlist from "@components/Pages/Wishlist";
import Navbar from "@components/Layout/Navbar";
import Footer from "@components/Layout/Footer";

export default function RoutePage() {
  return (
      <div>
        <Navbar />
        <Wishlist />
        <Footer />
      </div>
  );
}
