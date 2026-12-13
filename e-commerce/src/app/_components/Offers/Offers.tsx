import Link from "next/link";
import { ArrowRight } from "lucide-react";

const offers = [
  {
    label: "🔥 Deal of the Day",
    title: "Fresh Organic Fruits",
    description: "Get up to 40% off on selected organic fruits",
    discount: "40% OFF",
    code: "ORGANIC40",
    action: "Shop Now",
    href: "/products",
    background: "from-emerald-500 to-emerald-700",
    accent: "text-emerald-700",
  },
  {
    label: "✨ New Arrivals",
    title: "Exotic Vegetables",
    description: "Discover our latest collection of premium vegetables",
    discount: "25% OFF",
    code: "FRESH25",
    action: "Explore Now",
    href: "/products",
    background: "from-orange-500 to-rose-500",
    accent: "text-orange-600",
  },
];

export default function Offers() {
  return (
    <section className="w-full">
      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-5 px-4 md:grid-cols-2 md:gap-6">
        {offers.map((offer) => (
          <article
            key={offer.title}
            className={`relative flex min-h-[340px] flex-col justify-center overflow-hidden rounded-[30px] bg-gradient-to-br ${offer.background} p-6 text-white sm:p-8 lg:min-h-[380px] lg:p-10`}
          >
            <span className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-white/10" />
            <span className="pointer-events-none absolute -bottom-28 -left-20 size-72 rounded-full bg-white/10" />

            <div className="relative z-10">
              <p className="mb-5 inline-flex rounded-full bg-white/15 px-5 py-2 text-sm font-semibold backdrop-blur-sm">
                {offer.label}
              </p>
              <h2 className="mb-3 max-w-[620px] text-3xl font-bold leading-tight md:text-4xl">
                {offer.title}
              </h2>
              <p className="mb-5 max-w-[620px] text-base text-white/85 md:text-lg">
                {offer.description}
              </p>

              <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="text-3xl font-bold md:text-4xl">
                  {offer.discount}
                </span>
                <span className="text-sm text-white/85 md:text-base">
                  Use code:{" "}
                  <strong className="font-bold text-white">{offer.code}</strong>
                </span>
              </div>

              <Link
                href={offer.href}
                className={`inline-flex items-center gap-3 rounded-full bg-white px-6 py-3 font-semibold transition hover:gap-4 hover:bg-white/90 ${offer.accent}`}
              >
                {offer.action}
                <ArrowRight className="size-5" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
