"use client";

import { Suspense } from "react";
import UserInbox from "@components/Pages/UserInbox";
import Header from "@components/Layout/Navbar";
import Guard from "@/routes/ProtectedRoute";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Guard>
        <>
          <Header />
          <UserInbox />
        </>
      </Guard>
    </Suspense>
  );
}
