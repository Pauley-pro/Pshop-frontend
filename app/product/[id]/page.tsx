"use client";

import { Suspense } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "@/lib/router-compat";
import ProductDetails from "@components/Pages/ProductDetails";
import Header from "@components/Layout/Navbar";
import Footer from "@components/Layout/Footer";

function FullPageLoader({ itemType = "product" }: { itemType?: "product" | "event" }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#f7f9fc] px-4">
      <div
        className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-[#0a2e5c]"
        aria-hidden="true"
      />
      <p className="text-sm text-slate-500">Loading {itemType} details...</p>
    </main>
  );
}

function ProductRouteContent() {
  const [searchParams] = useSearchParams();
  const isEvent = searchParams.has("isEvent");
  const { allProductsLoaded = false } = useSelector(
    (state: any) => state.products ?? {}
  );
  const { allEventsLoaded = false } = useSelector(
    (state: any) => state.events ?? {}
  );
  const isLoaded = isEvent ? allEventsLoaded : allProductsLoaded;

  if (!isLoaded) {
    return <FullPageLoader itemType={isEvent ? "event" : "product"} />;
  }

  return (
    <div>
      <Header />
      <ProductDetails />
      <Footer />
    </div>
  );
}

export default function RoutePage() {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <ProductRouteContent />
    </Suspense>
  );
}
