"use client";

import { useSelector } from "react-redux";
import { useNavigate } from "@/lib/router-compat";
import { useCategoryOptions } from "@/lib/useCategoryOptions";
import CategoryCardSkeleton from "@components/Skeletons/CategoryCardSkeleton";
import { FiArrowUpRight } from "react-icons/fi";

type CategoryOption = {
  _id: string;
  title: string;
  image?: { url?: string };
};

const categoryAccents = [
  "from-sky-50 to-blue-100/70",
  "from-orange-50 to-amber-100/70",
  "from-violet-50 to-indigo-100/70",
  "from-emerald-50 to-teal-100/70",
  "from-rose-50 to-pink-100/70",
  "from-cyan-50 to-sky-100/70",
];

const Categories = () => {
  const categoryOptions = (useCategoryOptions() ?? []) as CategoryOption[];
  const { isLoading: categoriesLoading } = useSelector(
    (state: any) => state.categories ?? {}
  );
  const navigate = useNavigate();

  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="mx-auto mb-12 w-full max-w-[1750px] px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8"
    >
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-orange-600">
            Explore Pshop
          </p>
          <h2 id="categories-heading" className="text-2xl font-extrabold tracking-tight text-[#0a2e5c] sm:text-3xl">
            Shop by <span className="text-[#ff5a1f]">Category</span>
          </h2>
          <p className="mt-2 max-w-xl text-sm text-slate-500 sm:text-base">
            Find what you need from our curated product categories.
          </p>
        </div>
        <button type="button" onClick={() => navigate("/products")} className="inline-flex w-fit items-center gap-2 text-sm font-bold text-[#0a2e5c] transition hover:text-orange-600">
          View all products <FiArrowUpRight size={17} />
        </button>
      </div>

      {categoryOptions.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categoryOptions.map((category, index) => (
            <button
              type="button"
              key={category._id}
              onClick={() => navigate(`/products?category=${encodeURIComponent(category.title)}`)}
              aria-label={`Shop ${category.title}`}
              className={`group relative flex min-h-[150px] w-full items-center justify-between overflow-hidden rounded-2xl border border-slate-100 bg-gradient-to-br ${categoryAccents[index % categoryAccents.length]} p-5 text-left shadow-[0_5px_22px_rgba(10,46,92,0.04)] transition duration-300 hover:-translate-y-1 hover:border-blue-100 hover:shadow-[0_14px_32px_rgba(10,46,92,0.10)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 sm:min-h-[180px] xl:min-h-[205px] 2xl:min-h-[230px]`}
            >
              <div className="relative z-10 flex max-w-[58%] flex-col items-start">
                <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-[#0a2e5c] shadow-sm">
                  <FiArrowUpRight size={16} />
                </span>
                <span className="text-base font-bold leading-snug text-[#0a2e5c] sm:text-lg">{category.title}</span>
                <span className="mt-1 text-xs font-medium text-slate-500 transition group-hover:text-[#0a2e5c]">Explore products</span>
              </div>

              {category.image?.url ? (
                <img src={category.image.url} alt="" aria-hidden="true" loading="lazy" className="absolute -bottom-2 -right-2 h-[118px] w-[48%] object-contain object-right-bottom transition duration-500 group-hover:scale-110 sm:h-[140px] xl:h-[160px] 2xl:h-[180px]" />
              ) : (
                <div aria-hidden="true" className="absolute -bottom-6 -right-5 h-28 w-28 rounded-full bg-white/50" />
              )}
              <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full border-[14px] border-white/30" />
            </button>
          ))}
        </div>
      ) : categoriesLoading ? (
        <div
          role="status"
          aria-live="polite"
          aria-busy="true"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          <span className="sr-only">Loading categories…</span>
          {Array.from({ length: 8 }).map((_, index) => (
            <CategoryCardSkeleton
              key={index}
              accent={categoryAccents[index % categoryAccents.length]}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-12 text-center">
          <h3 className="font-bold text-[#0a2e5c]">Categories coming soon</h3>
          <p className="mt-2 text-sm text-slate-500">Please check back shortly to explore our product categories.</p>
        </div>
      )}
    </section>
  );
};


export default Categories;
