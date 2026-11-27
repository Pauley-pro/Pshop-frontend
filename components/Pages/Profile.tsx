"use client";

import React, { useState } from "react";
import Loader from "@components/Layout/Loader";
import { useSelector } from "react-redux";
import ProfileContent from "@/Profile/ProfileContent";
import ProfileSidebar from "@/Profile/ProfileSidebar";

const Profile = () => {
  const { loading } = useSelector((state: any) => state.user);
  const [active, setActive] = useState(1);

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="mx-auto grid w-full max-w-[1600px] min-w-0 grid-cols-1 items-start gap-4 px-3 py-4 sm:px-5 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-5 lg:px-8">
        <aside className="min-w-0 lg:sticky lg:top-5">
          <ProfileSidebar active={active} setActive={setActive} />
        </aside>

        <section className="min-w-0">
          <ProfileContent active={active} setActive={setActive} />
        </section>
      </main>
    </div>
  );
};

export default Profile;
