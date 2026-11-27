"use client";

/**
 * Mirrors EventCard: image with badges, title, pricing, sales/stock row,
 * countdown panel, and the two action buttons.
 */
const EventCardSkeleton = () => {
  return (
    <article
      aria-hidden="true"
      className="flex h-full animate-pulse flex-col overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[0_8px_30px_rgba(10,46,92,0.05)]"
    >
      <div className="relative flex h-60 w-full items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/50 to-orange-50/40 sm:h-64">
        <div className="h-full w-full bg-slate-100/70" />
        <div className="absolute left-3 top-3 h-8 w-24 rounded-xl bg-slate-200/80" />
        <div className="absolute right-3 top-3 h-10 w-10 rounded-full bg-white/80" />
        <div className="absolute bottom-3 left-3 h-7 w-20 rounded-lg bg-white/80" />
      </div>

      <div className="flex flex-1 flex-col px-4 pb-4 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-h-12 flex-1 space-y-2">
            <div className="h-4 w-full rounded bg-slate-100" />
            <div className="h-4 w-3/4 rounded bg-slate-100" />
          </div>
          <div className="h-5 w-12 rounded bg-slate-100" />
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-x-2 gap-y-1">
          <div className="h-7 w-24 rounded bg-slate-100" />
          <div className="h-4 w-16 rounded bg-slate-100" />
          <div className="h-5 w-10 rounded bg-slate-100" />
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="h-3 w-16 rounded bg-slate-100" />
          <div className="h-3 w-20 rounded bg-slate-100" />
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-orange-100 bg-gradient-to-r from-orange-50/80 to-amber-50/60 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="h-3 w-24 rounded bg-slate-200/70" />
            <div className="h-3 w-16 rounded bg-slate-200/70" />
          </div>
          <div className="h-10 w-full rounded-xl bg-white/70" />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="h-11 rounded-xl bg-slate-100" />
          <div className="h-11 rounded-xl bg-slate-100" />
        </div>
      </div>
    </article>
  );
};

export default EventCardSkeleton;
