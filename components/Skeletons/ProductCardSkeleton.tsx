"use client";

type ProductCardSkeletonProps = {
  featured?: boolean;
};

/**
 * Mirrors the layout of ProductCard so the loading state keeps the same
 * footprint (image, shop, title, rating, price, and actions).
 */
const ProductCardSkeleton = ({ featured = false }: ProductCardSkeletonProps) => {
  return (
    <article
      aria-hidden="true"
      className="flex h-full min-w-0 animate-pulse flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white p-3 shadow-[0_5px_24px_rgba(10,46,92,0.05)]"
    >
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 to-blue-50/70 ${
          featured
            ? "-mx-3 -mt-3 mb-2 h-[165px] w-[calc(100%+1.5rem)] rounded-t-2xl sm:h-[175px] 2xl:h-[185px]"
            : "mb-3 h-52 rounded-xl sm:h-56"
        }`}
      >
        <div className="h-full w-full bg-slate-100/80" />
        <div className="absolute left-3 top-3 h-6 w-12 rounded-lg bg-slate-200/80" />
        <div className="absolute right-3 top-3 h-9 w-9 rounded-full bg-white/80" />
        {featured && (
          <div className="absolute right-3 top-14 h-9 w-9 rounded-full bg-white/80" />
        )}
      </div>

      <div className="mb-1 flex items-center gap-1.5">
        <div className="h-5 w-5 shrink-0 rounded-full bg-slate-100" />
        <div className="h-3 w-24 rounded bg-slate-100" />
      </div>

      <div className="space-y-1.5">
        <div className="h-4 w-full rounded bg-slate-100" />
        <div className="h-4 w-3/4 rounded bg-slate-100" />
      </div>

      <div className={`flex min-h-5 items-center gap-2 ${featured ? "mt-1" : "mt-2"}`}>
        <div className="flex items-center gap-0.5">
          {[0, 1, 2, 3, 4].map((star) => (
            <div key={star} className="h-3.5 w-3.5 rounded-full bg-slate-100" />
          ))}
        </div>
        <div className="h-3 w-10 rounded bg-slate-100" />
      </div>

      <div
        className={`flex flex-wrap items-baseline gap-x-2 gap-y-1 ${
          featured ? "mt-1" : "mt-3"
        }`}
      >
        <div className="h-5 w-20 rounded bg-slate-100" />
        <div className="h-3 w-12 rounded bg-slate-100" />
        <div className="ml-auto h-3 w-12 rounded bg-slate-100" />
      </div>

      <div
        className={`grid gap-2 ${
          featured ? "mt-2 grid-cols-[minmax(0,1fr)_auto]" : "mt-4 grid-cols-[44px_minmax(0,1fr)]"
        }`}
      >
        {!featured && <div className="h-11 rounded-xl bg-slate-100" />}
        <div className={`${featured ? "h-10" : "h-11"} rounded-xl bg-slate-100`} />
        {featured && <div className="h-10 w-24 rounded-xl bg-slate-100" />}
      </div>
    </article>
  );
};

export default ProductCardSkeleton;
