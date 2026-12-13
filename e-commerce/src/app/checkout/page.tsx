import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ReceiptText } from "lucide-react";
import { getAddresses, getCart } from "@/api/services/account.service";
import ServiceFeatures from "../_components/ServiceFeatures/ServiceFeatures";
import CheckoutForm from "./CheckoutForm";

export default async function CheckoutPage() {
  const [cart, addressResult] = await Promise.all([getCart(), getAddresses()]);

  if (cart.status === "unauthenticated") {
    redirect("/login?callbackUrl=%2Fcheckout");
  }
  if (cart.status === "error") {
    return (
      <>
        <main className="flex min-h-[55vh] items-center justify-center px-4 py-16">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">
              Checkout unavailable
            </h1>
            <p role="alert" className="mt-3 text-gray-600">
              {cart.message}
            </p>
            <Link
              href="/cart"
              className="mt-5 inline-block font-semibold text-green-700 hover:underline"
            >
              Return to cart
            </Link>
          </div>
        </main>
        <ServiceFeatures />
      </>
    );
  }

  if (cart.data.lines.length === 0 || !cart.data.cartId) {
    return (
      <>
        <main className="flex min-h-[55vh] items-center justify-center px-4 py-16">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">
              Your cart is empty
            </h1>
            <p className="mt-3 text-gray-600">
              Add a product before continuing to checkout.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
            >
              Browse products
            </Link>
          </div>
        </main>
        <ServiceFeatures />
      </>
    );
  }

  return (
    <>
      <main className="min-h-full bg-slate-50/70">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm">
            <ol className="flex items-center gap-2 text-gray-500">
              <li>
                <Link href="/" className="transition hover:text-green-700">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href="/cart"
                  className="transition hover:text-green-700"
                >
                  Cart
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-slate-900">
                Checkout
              </li>
            </ol>
          </nav>

          <header className="mb-8 flex flex-wrap items-center justify-between gap-5">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-500 to-green-700 text-white shadow-md shadow-green-700/15">
                  <ReceiptText className="size-7" aria-hidden="true" />
                </span>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  Complete Your Order
                </h1>
              </div>
              <p className="mt-2 text-sm text-gray-500 sm:text-base">
                Review your items and complete your purchase
              </p>
            </div>
            <Link
              href="/cart"
              className="inline-flex min-h-10 items-center gap-2 rounded-md text-sm font-medium text-green-700 transition hover:text-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to Cart
            </Link>
          </header>

          <CheckoutForm
            cart={cart.data}
            addresses={
              addressResult.status === "success" ? addressResult.data : []
            }
            addressError={
              addressResult.status === "error"
                ? addressResult.message
                : undefined
            }
          />
        </div>
      </main>
      <ServiceFeatures />
    </>
  );
}
