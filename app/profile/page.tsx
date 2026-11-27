"use client";

import Profile from "@components/Pages/Profile";
import Header from "@components/Layout/Navbar";
import Guard from "@/routes/ProtectedRoute";

export default function RoutePage() {
  return (
      <Guard>
        <>
          <Header compact />
          <Profile />
        </>
      </Guard>
  );
}
