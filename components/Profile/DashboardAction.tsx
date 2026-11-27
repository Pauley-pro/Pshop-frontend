"use client";

import React from "react";

const DashboardAction = ({
  icon: Icon,
  title,
  description,
  action,
  onClick,
  tone,
}: any) => {
  const tones: Record<string, string> = {
    blue: "bg-blue-50 text-blue-700 border-blue-400",
    orange: "bg-orange-50 text-orange-700 border-orange-400",
    green: "bg-emerald-50 text-emerald-700 border-emerald-400",
  };
  return (
    <div className={`rounded-2xl p-5 ${tones[tone].split(" ").slice(0, 2).join(" ")}`}>
      <div className="flex items-start gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/80 text-2xl">
          <Icon />
        </span>
        <div>
          <h3 className="font-bold text-[#0b1e55]">{title}</h3>
          <p className="mt-1 text-sm leading-5 text-slate-700">{description}</p>
        </div>
      </div>
      <button
        onClick={onClick}
        className={`mt-4 rounded-lg border bg-white px-4 py-2 text-sm font-semibold ${tones[tone].split(" ").slice(2).join(" ")}`}
      >
        {action}
      </button>
    </div>
  );
};

export default DashboardAction;
