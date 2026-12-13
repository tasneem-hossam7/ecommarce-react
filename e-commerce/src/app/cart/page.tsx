import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  Check,
  LockKeyhole,
  ShoppingBag,
  ShoppingCart,
  Truck,
} from "lucide-react";
import { getCart } from "@/api/services/account.service";
import ServiceFeatures from "../_components/ServiceFeatures/ServiceFeatures";
import CartControls from "./CartControls";

function CartNotice({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <main className="flex min-h-[55vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-xl text-center">
        <div className="mx-auto mb-7 flex size-24 items-center justify-center rounded-full bg-gray-100 text-gray-400">
          <ShoppingBag className="size-10" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        <p className="mt-3 text-base leading-7 text-gray-500">{message}</p>
        {action}
      </div>
    </main>
  );
}

export default async function CartPage() {
  const result = await getCart();

  if (result.status === "unauthenticated") {
    return (
      <>
        <CartNotice
          title="Sign in to view your cart"
          message="Your cart is connected to your account. Sign in to see saved items."
          action={
            <Link
              href="/login?callbackUrl=%2Fcart"
              className="mx-auto mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-green-700 px-6 font-semibold text-white transition hover:bg-green-800"
            >
              Sign In <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          }
        />
        <ServiceFeatures />
      </>
    );
  }

  if (result.status === "error") {
    return (
      <>
        <CartNotice
          title="We couldn’t load your cart"
          message={result.message}
          action={
            <Link
              href="/cart"
              className="mx-auto mt-7 inline-flex h-12 items-center justify-center rounded-lg border border-gray-300 px-6 font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Try again
            </Link>
          }
        />
        <ServiceFeatures />
      </>
    );
  }

  const { lines, totalItems, totalPrice } = result.data;
  if (lines.length === 0) {
    return (
      <>
        <CartNotice
          title="Your cart is empty"
          message="Looks like you haven’t added anything to your cart yet. Start exploring our products!"
          action={
            <Link
              href="/products"
              className="mx-auto mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-green-700 px-6 font-semibold text-white shadow-sm transition hover:bg-green-800"
            >
              Start Shopping <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          }
        />
        <ServiceFeatures />
      </>
    );
  }

  const qualifiesForFreeShipping = totalPrice > 500;

  return (
    <>
      <main className="mx-auto min-h-[55vh] w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <nav aria-label="Breadcrumb" className="mb-5 text-sm">
          <ol className="flex items-center gap-2 text-gray-500">
            <li>
              <Link href="/" className="transition hover:text-green-700">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-gray-900">
              Shopping Cart
            </li>
          </ol>
        </nav>

        <header className="mb-8">
          <div className="flex items-center gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-green-600 text-white shadow-sm">
              <ShoppingCart className="size-7" aria-hidden="true" />
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Shopping Cart
            </h1>
          </div>
          <p className="mt-2 text-base text-gray-500">
            You have{" "}
            <span className="font-semibold text-green-600">
              {totalItems} {totalItems === 1 ? "item" : "items"}
            </span>{" "}
            in your cart
          </p>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2.1fr)_minmax(320px,0.95fr)] lg:gap-8">
          <section aria-label="Cart items" className="min-w-0">
            <ul className="space-y-4">
              {lines.map((line) => (
                <li
                  key={line.productId}
                  className="grid grid-cols-[84px_minmax(0,1fr)] gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:grid-cols-[112px_minmax(0,1fr)] sm:gap-5 sm:p-5 lg:grid-cols-[140px_minmax(0,1fr)]"
                >
                  <Link
                    href={`/products/${line.productId}`}
                    className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-gray-50 p-2 sm:p-3"
                  >
                    <img
                      src={line.imageCover}
                      alt={line.title}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-col justify-between gap-4">
                    <div className="min-w-0">
                      <Link
                        href={`/products/${line.productId}`}
                        className="line-clamp-2 text-base font-semibold leading-6 text-gray-900 transition hover:text-green-700 sm:text-lg"
                      >
                        {line.title}
                      </Link>
                      {(line.categoryName || line.sku) && (
                        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm">
                          {line.categoryName && (
                            <span className="rounded-full bg-green-50 px-3 py-1 font-medium text-green-700">
                              {line.categoryName}
                            </span>
                          )}
                          {line.categoryName && line.sku && (
                            <span aria-hidden="true" className="text-gray-300">
                              ·
                            </span>
                          )}
                          {line.sku && (
                            <span className="text-gray-500">SKU: {line.sku}</span>
                          )}
                        </div>
                      )}
                      <p className="mt-2.5">
                        <span className="font-bold text-green-600">
                          {line.unitPrice.toLocaleString()} EGP
                        </span>
                        <span className="ml-2 text-sm text-gray-400">per unit</span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div className="flex min-w-0 flex-wrap items-center gap-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            line.availableQuantity === undefined
                              ? "bg-gray-100 text-gray-600"
                              : line.availableQuantity > 0
                                ? "bg-green-500 text-white"
                                : "bg-red-50 text-red-600"
                          }`}
                        >
                          {line.availableQuantity !== undefined &&
                            line.availableQuantity > 0 && (
                              <Check className="size-3" aria-hidden="true" />
                            )}
                          {line.availableQuantity === undefined
                            ? "Stock status unavailable"
                            : line.availableQuantity > 0
                              ? "In Stock"
                              : "Out of Stock"}
                        </span>
                        <CartControls
                          productId={line.productId}
                          quantity={line.quantity}
                          availableQuantity={line.availableQuantity}
                        />
                      </div>
                      <p className="shrink-0 text-right">
                        <span className="block text-xs text-gray-400">Total</span>
                        <span className="text-lg font-bold text-gray-900 sm:text-xl">
                          {(line.unitPrice * line.quantity).toLocaleString()}
                        </span>{" "}
                        <span className="text-sm text-gray-400">EGP</span>
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 text-sm font-medium text-green-700 transition hover:text-green-800"
              >
                <ArrowRight className="size-4 rotate-180" aria-hidden="true" />
                Continue shopping
              </Link>
              <CartControls showClear />
            </div>
          </section>

          <aside className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm lg:sticky lg:top-6">
            <div className="bg-gradient-to-r from-green-600 to-green-700 px-5 py-5 text-white sm:px-6">
              <div className="flex items-center gap-3">
                <ShoppingBag className="size-5" aria-hidden="true" />
                <h2 className="text-xl font-bold">Order Summary</h2>
              </div>
              <p className="mt-1.5 text-sm text-green-50">
                {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
              </p>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div className="flex items-center gap-3 rounded-xl bg-green-50 px-4 py-4 text-green-700">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-green-100">
                  <Truck className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold">Free Shipping!</p>
                  <p className="mt-0.5 text-sm text-green-600">
                    {qualifiesForFreeShipping
                      ? "You qualify for free delivery"
                      : "Free delivery on orders over 500 EGP"}
                  </p>
                </div>
              </div>

              <dl className="space-y-4 text-sm sm:text-base">
                <div className="flex items-center justify-between gap-4 text-gray-600">
                  <dt>Subtotal</dt>
                  <dd className="font-medium text-gray-900">
                    {totalPrice.toLocaleString()} EGP
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 text-gray-600">
                  <dt>Shipping</dt>
                  <dd
                    className={
                      qualifiesForFreeShipping
                        ? "font-medium text-green-600"
                        : "text-right font-medium text-gray-500"
                    }
                  >
                    {qualifiesForFreeShipping ? "FREE" : "Calculated at checkout"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-dashed border-gray-200 pt-4 text-gray-900">
                  <dt className="font-semibold">Total</dt>
                  <dd className="text-xl font-bold sm:text-2xl">
                    {totalPrice.toLocaleString()}{" "}
                    <span className="text-sm font-medium text-gray-400">EGP</span>
                  </dd>
                </div>
              </dl>

              <CartControls showCoupon />

              <Link
                href="/checkout"
                className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 to-green-700 px-5 py-3 font-semibold text-white shadow-md shadow-green-700/15 transition hover:from-green-700 hover:to-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
              >
                <LockKeyhole className="size-4" aria-hidden="true" />
                Secure Checkout
              </Link>
            </div>
          </aside>
        </div>
      </main>
      <ServiceFeatures />
    </>
  );
}
