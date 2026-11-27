"use client";

import {
  SiSony,
  SiDell,
  SiLg,
  SiApple,
  SiMicrosoft,
  SiSamsung,
  SiHp,
  SiLenovo,
  SiAsus,
  SiIntel,
  SiNvidia,
  SiAmazon,
} from "react-icons/si";

const brands = [
  { name: "Sony", Icon: SiSony, color: "#000000" },
  { name: "Dell", Icon: SiDell, color: "#0076CE" },
  { name: "LG", Icon: SiLg, color: "#A50034" },
  { name: "Apple", Icon: SiApple, color: "#111111" },
  { name: "Microsoft", Icon: SiMicrosoft, color: "#737373" },
  { name: "Samsung", Icon: SiSamsung, color: "#1428A0" },
  { name: "HP", Icon: SiHp, color: "#0096D6" },
  { name: "Lenovo", Icon: SiLenovo, color: "#E2231A" },
  { name: "ASUS", Icon: SiAsus, color: "#000000" },
  { name: "Intel", Icon: SiIntel, color: "#0071C5" },
  { name: "NVIDIA", Icon: SiNvidia, color: "#76B900" },
  { name: "Amazon", Icon: SiAmazon, color: "#111111" },
];

const Sponsored = () => {
  return (
    <section
      aria-labelledby="trusted-brands-heading"
      className="relative mb-12 w-full overflow-hidden bg-white"
    >
      <div className="mx-auto max-w-[1840px] px-4 py-12 sm:px-6 sm:py-16 lg:px-10 lg:py-20">
        {/* Section Heading */}
        <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-14">
          <div className="mb-4 flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-orange-600" />

            <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-orange-600 sm:text-sm">
              Our Partners
            </p>

            <span className="h-px w-8 bg-orange-600" />
          </div>

          <h2
            id="trusted-brands-heading"
            className="text-3xl font-extrabold leading-tight tracking-tight text-[#0a2e5c] sm:text-4xl lg:text-5xl"
          >
            Trusted by{" "}
            <span className="text-[#ff5a1f]">Leading Brands</span>
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            We partner with globally recognized brands and trusted sellers
            to bring you quality products, reliable service, and exceptional
            shopping experiences.
          </p>
        </div>

        {/* Sponsor Cards */}
        <div className="mx-auto grid max-w-[1600px] grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6 lg:gap-5">
          {brands.map(({ name, Icon, color }) => (
            <div
              key={name}
              role="img"
              aria-label={`${name} logo`}
              className="group flex min-h-[105px] items-center justify-center rounded-2xl border border-slate-100 bg-white px-4 py-6 shadow-[0_4px_20px_rgba(10,46,92,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-100 hover:shadow-[0_12px_30px_rgba(10,46,92,0.09)] sm:min-h-[125px] lg:min-h-[140px]"
            >
              <Icon
                aria-hidden="true"
                size={64}
                color={color}
                className="max-h-[58px] max-w-full transition-transform duration-300 group-hover:scale-110 sm:max-h-[68px]"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Sponsored;