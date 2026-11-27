"use client";

import { Suspense } from "react";
import Events from "@components/Pages/Events";
import Header from "@components/Layout/Navbar";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
        <>
          <Header activeHeading={4} />
          <Events />
        </>
    </Suspense>
  );
}
