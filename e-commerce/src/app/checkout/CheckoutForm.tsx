"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Banknote,
  Building2,
  Check,
  CreditCard,
  Info,
  LockKeyhole,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react";
import {
  FaCcAmex,
  FaCcMastercard,
  FaCcVisa,
} from "react-icons/fa";
import type {
  CartData,
  SavedAddress,
} from "@/api/services/account.service";
import { placeCashOrder, startOnlineCheckout } from "./actions";

export default function CheckoutForm({
  cart,
  addresses,
  addressError,
}: {
  cart: CartData;
  addresses: SavedAddress[];
  addressError?: string;
}) {
  const [shippingAddress, setShippingAddress] = useState({
    city: addresses[0]?.city ?? "",
    details: addresses[0]?.details ?? "",
    phone: addresses[0]?.phone ?? "",
  });
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "online">("cash");
  const [pending, startTransition] = useTransition();
  const [submitting, setSubmitting] = useState(false);
  const submissionInFlight = useRef(false);
  const router = useRouter();

  function updateAddress(
    field: keyof typeof shippingAddress,
    value: string,
  ) {
    setShippingAddress((current) => ({ ...current, [field]: value }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionInFlight.current) return;

    const address = {
      city: shippingAddress.city.trim(),
      details: shippingAddress.details.trim(),
      phone: shippingAddress.phone.trim(),
    };
    if (
      address.city.length < 2 ||
      address.details.length < 5 ||
      !/^\+?[0-9]{10,15}$/.test(address.phone)
    ) {
      toast.error("Enter a valid city, street address, and phone number.");
      return;
    }

    submissionInFlight.current = true;
    setSubmitting(true);
    startTransition(async () => {
      let completed = false;
      try {
        const result =
          paymentMethod === "cash"
            ? await placeCashOrder(address)
            : await startOnlineCheckout(address);

        if (!result.success) {
          toast.error(result.message);
          return;
        }

        completed = true;
        toast.success(result.message);
        if (result.redirectUrl) {
          window.location.assign(result.redirectUrl);
          return;
        }

        router.push("/profile/orders");
        router.refresh();
      } catch {
        toast.error("Checkout failed. Please try again.");
      } finally {
        if (!completed) {
          submissionInFlight.current = false;
          setSubmitting(false);
        }
      }
    });
  }

  return (
    <form
      onSubmit={submit}
      className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,2.1fr)_minmax(320px,0.95fr)] lg:gap-8"
    >
      <div className="min-w-0 space-y-6">
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-green-600 to-green-700 px-5 py-4 text-white sm:px-6">
            <div className="flex items-center gap-3">
              <MapPin className="size-5" aria-hidden="true" />
              <h2 className="text-lg font-bold sm:text-xl">Shipping Address</h2>
            </div>
            <p className="mt-1 text-sm text-green-50">
              Where should we deliver your order?
            </p>
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-4 text-blue-800">
              <Info className="mt-0.5 size-5 shrink-0 text-blue-600" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">Delivery Information</p>
                <p className="mt-1 text-xs leading-5 text-blue-700 sm:text-sm">
                  Please ensure your address is accurate for smooth delivery.
                </p>
              </div>
            </div>

            {addressError && (
              <p
                role="status"
                className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
              >
                Saved addresses could not be loaded. You can still enter your
                shipping details manually.
              </p>
            )}

            <label className="block text-sm font-medium text-slate-700">
              City <span className="text-red-500">*</span>
              <span className="relative mt-2 block">
                <span className="pointer-events-none absolute left-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                  <Building2 className="size-4" aria-hidden="true" />
                </span>
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  disabled={submitting}
                  autoComplete="address-level2"
                  value={shippingAddress.city}
                  onChange={(event) => updateAddress("city", event.target.value)}
                  placeholder="e.g. Cairo, Alexandria, Giza"
                  className="min-h-14 w-full rounded-xl border border-gray-200 bg-white py-3 pl-14 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </span>
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Street Address <span className="text-red-500">*</span>
              <span className="relative mt-2 block">
                <span className="pointer-events-none absolute left-3 top-3 flex size-8 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                  <MapPin className="size-4" aria-hidden="true" />
                </span>
                <textarea
                  required
                  minLength={5}
                  disabled={submitting}
                  value={shippingAddress.details}
                  onChange={(event) =>
                    updateAddress("details", event.target.value)
                  }
                  autoComplete="street-address"
                  rows={3}
                  placeholder="Street name, building number, floor, apartment..."
                  className="min-h-28 w-full resize-y rounded-xl border border-gray-200 bg-white py-3 pl-14 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </span>
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Phone Number <span className="text-red-500">*</span>
              <span className="relative mt-2 block">
                <span className="pointer-events-none absolute left-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                  <Phone className="size-4" aria-hidden="true" />
                </span>
                <input
                  required
                  type="tel"
                  inputMode="tel"
                  disabled={submitting}
                  autoComplete="tel"
                  pattern="\+?[0-9]{10,15}"
                  maxLength={16}
                  value={shippingAddress.phone}
                  onChange={(event) =>
                    updateAddress("phone", event.target.value)
                  }
                  placeholder="01xxxxxxxxx"
                  aria-describedby="phone-hint"
                  className="min-h-14 w-full rounded-xl border border-gray-200 bg-white py-3 pl-14 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
                <span
                  id="phone-hint"
                  className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 text-xs text-gray-400 sm:inline"
                >
                  10-15 digits
                </span>
              </span>
            </label>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-green-600 to-green-700 px-5 py-4 text-white sm:px-6">
            <div className="flex items-center gap-3">
              <CreditCard className="size-5" aria-hidden="true" />
              <h2 className="text-lg font-bold sm:text-xl">Payment Method</h2>
            </div>
            <p className="mt-1 text-sm text-green-50">
              Choose how you’d like to pay
            </p>
          </div>

          <fieldset className="space-y-4 p-5 sm:p-6">
            <legend className="sr-only">Choose a payment method</legend>
            <label
              className={`flex min-h-24 cursor-pointer items-center justify-between gap-4 rounded-xl border-2 p-4 transition focus-within:ring-2 focus-within:ring-green-200 sm:p-5 ${
                paymentMethod === "cash"
                  ? "border-green-500 bg-green-50"
                  : "border-gray-200 bg-white hover:border-gray-300"
              }`}
            >
              <input
                className="sr-only"
                type="radio"
                name="paymentMethod"
                value="cash"
                checked={paymentMethod === "cash"}
                disabled={submitting || pending}
                onChange={() => setPaymentMethod("cash")}
              />
              <span className="flex min-w-0 items-center gap-4">
                <span
                  className={`flex size-14 shrink-0 items-center justify-center rounded-xl text-white shadow-sm ${
                    paymentMethod === "cash"
                      ? "bg-green-600"
                      : "bg-gray-300"
                  }`}
                >
                  <Banknote className="size-6" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-bold text-slate-900">
                    Cash on Delivery
                  </span>
                  <span className="mt-1 block text-sm leading-5 text-gray-500">
                    Pay when your order arrives at your doorstep
                  </span>
                </span>
              </span>
              <span
                aria-hidden="true"
                className={`flex size-7 shrink-0 items-center justify-center rounded-full border ${
                  paymentMethod === "cash"
                    ? "border-green-600 bg-green-600 text-white"
                    : "border-gray-300 bg-white text-transparent"
                }`}
              >
                <Check className="size-4" />
              </span>
            </label>

            <label
              className={`flex min-h-24 cursor-pointer items-center justify-between gap-4 rounded-xl border-2 p-4 transition focus-within:ring-2 focus-within:ring-green-200 sm:p-5 ${
                paymentMethod === "online"
                  ? "border-green-500 bg-green-50"
                  : "border-gray-200 bg-white hover:border-gray-300"
              }`}
            >
              <input
                className="sr-only"
                type="radio"
                name="paymentMethod"
                value="online"
                checked={paymentMethod === "online"}
                disabled={submitting || pending}
                onChange={() => setPaymentMethod("online")}
              />
              <span className="flex min-w-0 items-center gap-4">
                <span
                  className={`flex size-14 shrink-0 items-center justify-center rounded-xl ${
                    paymentMethod === "online"
                      ? "bg-green-600 text-white"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  <CreditCard className="size-6" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-bold text-slate-900">
                    Pay Online
                  </span>
                  <span className="mt-1 block text-sm leading-5 text-gray-500">
                    Secure payment with Credit/Debit Card via Stripe
                  </span>
                  <span
                    className="mt-2 flex items-center gap-2 text-xl text-slate-500"
                    aria-label="Visa, Mastercard, and American Express accepted by Stripe"
                  >
                    <FaCcVisa aria-hidden="true" />
                    <FaCcMastercard aria-hidden="true" />
                    <FaCcAmex aria-hidden="true" />
                  </span>
                </span>
              </span>
              <span
                aria-hidden="true"
                className={`size-7 shrink-0 rounded-full border-2 ${
                  paymentMethod === "online"
                    ? "border-green-600 bg-green-600"
                    : "border-gray-300 bg-white"
                }`}
              />
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-green-100 bg-emerald-50 px-4 py-4 text-green-800">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-semibold">
                  Secure Checkout
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-green-700">
                  Online payments are completed on Stripe’s hosted checkout.
                </span>
              </span>
            </div>
          </fieldset>
        </section>
      </div>

      <aside className="min-w-0 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm lg:sticky lg:top-6">
        <div className="bg-gradient-to-r from-green-600 to-green-700 px-5 py-4 text-white sm:px-6">
          <div className="flex items-center gap-3">
            <LockKeyhole className="size-5" aria-hidden="true" />
            <h2 className="text-lg font-bold sm:text-xl">Order Summary</h2>
          </div>
          <p className="mt-1 text-sm text-green-50">
            {cart.totalItems} {cart.totalItems === 1 ? "item" : "items"}
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <ul
            aria-label="Items in your order"
            className="max-h-60 space-y-3 overflow-y-auto pr-1"
          >
            {cart.lines.map((line) => (
              <li
                key={line.productId}
                className="flex min-w-0 items-center gap-3 rounded-xl bg-gray-50 p-3"
              >
                <Link
                  href={`/products/${line.productId}`}
                  aria-label={`View ${line.title}`}
                  className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-white p-1.5"
                >
                  <img
                    src={line.imageCover}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                </Link>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-slate-800">
                    {line.title}
                  </span>
                  <span className="mt-1 block text-xs text-gray-500">
                    {line.quantity} × {line.unitPrice.toLocaleString()} EGP
                  </span>
                </span>
                <span className="shrink-0 text-sm font-bold text-slate-900">
                  {(line.unitPrice * line.quantity).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-3 border-t border-gray-100 pt-4 text-sm sm:text-base">
            <div className="flex items-center justify-between gap-3 text-gray-600">
              <dt>Subtotal</dt>
              <dd className="font-medium text-slate-800">
                {cart.totalPrice.toLocaleString()} EGP
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 text-gray-600">
              <dt className="flex items-center gap-2">
                <Truck className="size-4 text-gray-400" aria-hidden="true" />
                Shipping
              </dt>
              <dd
                className={
                  cart.totalPrice > 500
                    ? "font-semibold text-green-600"
                    : "text-right text-sm text-gray-500"
                }
              >
                {cart.totalPrice > 500 ? "FREE" : "Calculated at checkout"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-gray-100 pt-4 text-slate-900">
              <dt className="font-bold">Total</dt>
              <dd className="text-xl font-bold text-green-600 sm:text-2xl">
                {cart.totalPrice.toLocaleString()}
                <span className="ml-1 text-xs font-medium text-gray-500">
                  EGP
                </span>
              </dd>
            </div>
          </dl>

          {cart.totalPrice <= 500 && (
            <p className="mt-2 text-right text-xs leading-5 text-gray-400">
              Shipping charges, if applicable, are confirmed by the store.
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || pending}
            className="mt-5 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 to-green-700 px-5 py-3 font-semibold text-white shadow-md shadow-green-700/15 transition hover:from-green-700 hover:to-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LockKeyhole className="size-4" aria-hidden="true" />
            {submitting || pending
              ? paymentMethod === "online"
                ? "Connecting to Stripe..."
                : "Placing Order..."
              : paymentMethod === "online"
                ? "Continue to Payment"
                : "Place Order"}
          </button>

          <div className="mt-4 flex items-center justify-center gap-3 border-t border-gray-100 pt-4 text-[11px] font-medium text-gray-500 sm:gap-4 sm:text-xs">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-green-600" aria-hidden="true" />
              Secure
            </span>
            <span aria-hidden="true" className="h-4 border-l border-gray-200" />
            <span className="inline-flex items-center gap-1.5">
              <Truck className="size-3.5 text-blue-500" aria-hidden="true" />
              Fast Delivery
            </span>
            <span aria-hidden="true" className="h-4 border-l border-gray-200" />
            <span className="inline-flex items-center gap-1.5">
              <Check className="size-3.5 text-orange-500" aria-hidden="true" />
              Easy Returns
            </span>
          </div>
        </div>
      </aside>
    </form>
  );
}
