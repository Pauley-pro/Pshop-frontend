"use client";

import React from "react";
import { useSelector } from "react-redux";
import EventCard from "@components/Events/EventCard";
import EventCardSkeleton from "@components/Skeletons/EventCardSkeleton";

const Events = () => {
  const { allEvents, isLoading } = useSelector((state: any) => state.events);
  return (
    <>
      {isLoading ? (
        <div role="status" aria-live="polite" aria-busy="true">
          <span className="sr-only">Loading event…</span>
          <EventCardSkeleton />
        </div>
      ) : (
        <div>
          <EventCard active={true} data={allEvents && allEvents[0]} />
        </div>
      )}
    </>
  );
};

export default Events;
