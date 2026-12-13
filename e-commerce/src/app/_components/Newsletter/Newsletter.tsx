"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Leaf, Mail, Smartphone, Tag, Truck } from "lucide-react";
import { FaApple, FaGooglePlay } from "react-icons/fa6";

const benefits = [
  { label: "Fresh Picks Weekly", icon: Leaf },
  { label: "Free Delivery Codes", icon: Truck },
  { label: "Members-Only Deals", icon: Tag },
];

export default function Newsletter() {
  const [feedback, setFeedback] = useState("");

  function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(
      "Newsletter subscriptions are not supported by the current API.",
    );
  }

  return (
    <section className="bg-gradient-to-b from-white to-gray-50 py-[71px] lg:py-16">
      <div className="container mx-auto grid max-w-[1280px] gap-8 px-4 lg:grid-cols-[1.4fr_0.8fr] lg:items-stretch">
        <div className="flex min-h-[526px] flex-col justify-center py-4">
          <div className="mb-8 flex items-center gap-5">
            <span className="flex size-20 shrink-0 items-center justify-center rounded-3xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">
              <Mail className="size-9" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">
                Newsletter
              </p>
              <p className="mt-1 text-sm text-gray-500">50,000+ subscribers</p>
            </div>
          </div>

          <h2 className="max-w-[720px] text-3xl font-bold leading-snug text-gray-900 lg:text-4xl">
            Get the Freshest Updates{" "}
            <span className="text-emerald-600">Delivered Free</span>
          </h2>
          <p className="mt-3 text-base leading-relaxed text-gray-500 lg:text-lg">
            Weekly recipes, seasonal offers &amp; exclusive member perks.
          </p>

          <div className="my-8 flex flex-wrap gap-3">
            {benefits.map(({ icon: Icon, ...benefit }) => (
              <span
                key={benefit.label}
                className="inline-flex min-h-14 items-center gap-3 rounded-full border border-emerald-100 bg-white px-5 py-3 text-sm text-gray-700 shadow-sm sm:text-base"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                {benefit.label}
              </span>
            ))}
          </div>

          <form onSubmit={handleSubscribe} className="flex flex-col gap-3 sm:flex-row">
            <label className="sr-only" htmlFor="newsletter-email">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              placeholder="you@example.com"
              className="min-w-0 flex-1 rounded-2xl border-2 border-gray-200 bg-white px-5 py-4 text-gray-800 shadow-sm outline-none transition focus:border-emerald-500"
            />
            <button
              type="submit"
              className="group inline-flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-8 py-4 font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-emerald-600"
            >
              Subscribe
              <ArrowRight
                className="size-5 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </form>

          <p className="mt-3 pl-1 text-xs text-gray-400">
            ✨ Unsubscribe anytime. No spam, ever.
          </p>
          {feedback && (
            <p role="status" aria-live="polite" className="mt-3 text-sm text-amber-700">
              {feedback}
            </p>
          )}
        </div>

        <div className="flex min-h-[420px] flex-col justify-between rounded-[32px] bg-gradient-to-br from-emerald-700 to-emerald-500 p-8 text-white shadow-xl shadow-emerald-800/15 sm:p-10 lg:min-h-[526px]">
          <div>
            <span className="mb-6 flex size-14 items-center justify-center rounded-2xl bg-white/15">
              <Smartphone className="size-7" aria-hidden="true" />
            </span>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-100">
              Mobile
            </p>
            <h3 className="text-2xl font-bold leading-tight">
              Shop Faster on Our App
            </h3>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-emerald-50/90">
              Get app-exclusive deals &amp; 15% off your first order.
            </p>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <button
              type="button"
              onClick={() =>
                setFeedback("App downloads are not available in this project.")
              }
              className="flex items-center gap-3 rounded-xl border border-white/30 bg-white/10 px-4 py-3 text-left backdrop-blur-sm transition hover:bg-white/15"
            >
              <FaApple className="size-7 shrink-0" aria-hidden="true" />
              <span>
                <span className="block text-[10px] uppercase tracking-wide text-emerald-100">
                  Download on
                </span>
                <span className="block font-semibold">App Store</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                setFeedback("App downloads are not available in this project.")
              }
              className="flex items-center gap-3 rounded-xl border border-white/30 bg-white/10 px-4 py-3 text-left backdrop-blur-sm transition hover:bg-white/15"
            >
              <FaGooglePlay className="size-6 shrink-0" aria-hidden="true" />
              <span>
                <span className="block text-[10px] uppercase tracking-wide text-emerald-100">
                  Get it on
                </span>
                <span className="block font-semibold">Google Play</span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
