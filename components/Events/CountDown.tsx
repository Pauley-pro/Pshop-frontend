"use client";

import React, { useEffect, useState } from "react";
import { FiClock, FiCheckCircle } from "react-icons/fi";

type CountDownProps = {
  data: {
    Finish_Date?: string | Date;
    [key: string]: any;
  };
};

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

const calculateTimeLeft = (
  finishDate?: string | Date
): TimeLeft | null => {
  if (!finishDate) return null;

  const endTime = new Date(finishDate).getTime();

  if (!Number.isFinite(endTime)) return null;

  const difference = endTime - Date.now();

  if (difference <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / (1000 * 60)) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
};

const CountDown = ({ data }: CountDownProps) => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const updateCountdown = () => {
      setTimeLeft(calculateTimeLeft(data?.Finish_Date));
    };

    updateCountdown();

    const timer = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(timer);
  }, [data?.Finish_Date]);

  if (!data?.Finish_Date) {
    return (
      <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-3 text-sm font-medium text-slate-500">
        <FiClock size={16} />
        End date unavailable
      </div>
    );
  }

  if (!timeLeft) {
    return (
      <div className="rounded-xl bg-amber-50 px-3 py-3 text-sm font-medium text-amber-700">
        Unable to calculate countdown
      </div>
    );
  }

  const isExpired =
    timeLeft.days === 0 &&
    timeLeft.hours === 0 &&
    timeLeft.minutes === 0 &&
    timeLeft.seconds === 0;

  if (isExpired) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-3 py-3">
        <FiCheckCircle className="shrink-0 text-red-500" size={18} />
        <div>
          <p className="text-sm font-extrabold text-red-700">
            Offer has ended
          </p>
          <p className="mt-0.5 text-xs text-red-500">
            This promotion is no longer active.
          </p>
        </div>
      </div>
    );
  }

  const units = [
    { label: "Days", value: timeLeft.days },
    { label: "Hours", value: timeLeft.hours },
    { label: "Mins", value: timeLeft.minutes },
    { label: "Secs", value: timeLeft.seconds },
  ];

  return (
    <div
      className="grid grid-cols-4 gap-2"
      role="timer"
      aria-label={`${timeLeft.days} days, ${timeLeft.hours} hours, ${timeLeft.minutes} minutes and ${timeLeft.seconds} seconds remaining`}
    >
      {units.map((unit) => (
        <div
          key={unit.label}
          className="flex min-w-0 flex-col items-center justify-center rounded-xl border border-orange-100 bg-white px-1 py-2.5 shadow-sm"
        >
          <span className="font-mono text-xl font-black tabular-nums tracking-tight text-[#0a2e5c] sm:text-2xl">
            {String(unit.value).padStart(2, "0")}
          </span>

          <span className="mt-1 text-[9px] font-bold uppercase tracking-wider text-slate-400 sm:text-[10px]">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
};

export default CountDown;