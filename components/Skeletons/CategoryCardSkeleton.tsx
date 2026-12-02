"use client";

type CategoryCardSkeletonProps = {
  accent: string;
};

const CategoryCardSkeleton = ({ accent }: CategoryCardSkeletonProps) => (
  <div
    aria-hidden="true"
    className={`relative flex min-h-[150px] w-full animate-pulse items-center justify-between overflow-hidden rounded-2xl border border-slate-100 bg-gradient-to-br ${accent} p-5 shadow-[0_5px_22px_rgba(10,46,92,0.04)] sm:min-h-[180px] xl:min-h-[205px] 2xl:min-h-[230px]`}
  >
    <div className="relative z-10 flex max-w-[58%] flex-col items-start">
      <span className="mb-3 h-8 w-8 rounded-full bg-white/80 shadow-sm" />
      <span className="h-5 w-32 max-w-full rounded bg-slate-300/60 sm:h-6" />
      <span className="mt-1 h-3 w-24 rounded bg-slate-300/50" />
    </div>
    <div className="absolute -bottom-2 -right-2 h-[118px] w-[48%] rounded-2xl bg-white/50 sm:h-[140px] xl:h-[160px] 2xl:h-[180px]" />
    <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full border-[14px] border-white/30" />
  </div>
);

export default CategoryCardSkeleton;
