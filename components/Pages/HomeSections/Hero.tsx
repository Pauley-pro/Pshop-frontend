"use client";

import Image from "next/image";

import {
  FiCheckCircle,
  FiHeadphones,
  FiShield,
  FiTruck,
} from "react-icons/fi";

export const HERO_BACKGROUND =
  "https://res.cloudinary.com/polad/image/upload/v1792165162/hero_f8yrgj.png";
const HERO_IMAGE =
  "https://res.cloudinary.com/polad/image/upload/v1792165213/heroright_ysdnyu.png";
const benefits = [
  { label: <>Fast<br />Delivery</>, Icon: FiTruck, color: "bg-blue-600" },
  { label: <>Secure<br />Payments</>, Icon: FiShield, color: "bg-orange-500" },
  { label: <>24/7<br />Support</>, Icon: FiHeadphones, color: "bg-indigo-600" },
  { label: <>Quality<br />Products</>, Icon: FiCheckCircle, color: "bg-emerald-500" },
];

const Hero = () => {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate w-full overflow-hidden bg-[#eaf6ff] bg-cover bg-center"
      style={{ backgroundImage: `url(${HERO_BACKGROUND})` }}
    >
      <div className="relative mx-auto grid min-h-[calc(100svh-8rem)] max-w-[1840px] grid-cols-1 items-center px-5 pb-0 pt-7 sm:px-8 sm:pt-8 lg:min-h-[calc(100svh-12.5rem)] lg:grid-cols-[0.95fr_1.05fr] lg:px-10 lg:py-8 xl:px-12">
        <div className="relative z-10 w-full max-w-[680px] pb-4 lg:pb-6">
          <h1
            id="hero-heading"
            className="text-[clamp(2.35rem,4.4vw,5.25rem)] font-extrabold leading-[0.96] tracking-[-0.055em] text-[#071b55]"
          >
            <span className="block whitespace-nowrap">Shop Smarter</span>
            <span className="block whitespace-nowrap text-[#f34b16]">Live Better</span>
          </h1>

          <p className="mt-3 max-w-[590px] text-sm leading-6 text-[#102957] sm:mt-4 sm:text-base sm:leading-7 lg:text-lg lg:leading-[1.4]">
            A wide range of quality products at great prices.
            <br className="hidden sm:block" /> Everything you need, all in one place.
          </p>

          <form
            action="/products"
            method="get"
            role="search"
            className="mt-5 flex h-[52px] w-full max-w-[560px] items-center overflow-hidden rounded-full border border-blue-100 bg-white/95 p-1 shadow-[0_8px_24px_rgba(50,130,200,0.14)] sm:mt-6 sm:h-[60px]"
          >
            <span className="pl-3 text-[#102957] sm:pl-5" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-5 w-5 sm:h-6 sm:w-6" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
            </span>
            <input
              type="search"
              name="search"
              aria-label="Search products"
              placeholder="Search for products, brands and more..."
              className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-[#102957] outline-none placeholder:text-slate-500 sm:px-4 sm:text-base"
            />
            <button
              type="submit"
              aria-label="Search"
              className="flex h-full w-[50px] shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-amber-500 to-orange-600 text-white transition hover:brightness-105 sm:w-[76px]"
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
            </button>
          </form>

          <ul className="mt-5 flex max-w-[700px] flex-wrap gap-x-4 gap-y-3 sm:mt-6 sm:gap-x-6 lg:gap-x-7">
            {benefits.map(({ label, Icon, color }, index) => (
              <li key={index} className="flex min-w-[calc(50%-0.5rem)] items-center gap-2 sm:min-w-0 sm:gap-2.5">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow-sm sm:h-11 sm:w-11 ${color}`}>
                  <Icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                </span>
                <span className="text-xs font-medium leading-4 text-[#071b45] sm:text-sm sm:leading-5">
                  {label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative -mx-5 h-[min(48vw,250px)] sm:-mx-8 sm:h-[min(42vw,320px)] lg:absolute lg:inset-y-0 lg:right-0 lg:mx-0 lg:h-full lg:w-[57%] xl:w-[58%]">
          <Image
            src={HERO_IMAGE}
            alt="Shopper with shopping bags and a selection of products"
            fill
            priority
            sizes="(max-width: 1023px) 100vw, 60vw"
            className="object-contain object-bottom lg:object-right-bottom"
          />
        </div>
      </div>
    </section>
  );
};

export default Hero;
