"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Minus, Plus, Tag, Trash2 } from "lucide-react";
import {
  applyCartCoupon,
  clearCart,
  removeCartItem,
  updateCartItem,
} from "./actions";

type CartControlsProps = {
  productId?: string;
  quantity?: number;
  availableQuantity?: number;
  showCoupon?: boolean;
  showClear?: boolean;
};

export default function CartControls({
  productId,
  quantity,
  availableQuantity,
  showCoupon = false,
  showClear = false,
}: CartControlsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [couponMessage, setCouponMessage] = useState<string | null>(null);

  function runAction(action: () => Promise<{ success: boolean; message: string }>) {
    startTransition(async () => {
      try {
        const result = await action();
        if (result.success) {
          toast.success(result.message);
          router.refresh();
        } else {
          toast.error(result.message);
        }
      } catch {
        toast.error("The request failed. Please try again.");
      }
    });
  }

  function submitCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const couponName = String(new FormData(form).get("couponName") ?? "");
    startTransition(async () => {
      try {
        const result = await applyCartCoupon(couponName);
        setCouponMessage(result.message);
        if (result.success) {
          toast.success(result.message);
          form.reset();
          router.refresh();
        } else {
          toast.error(result.message);
        }
      } catch {
        toast.error("The coupon request failed. Please try again.");
      }
    });
  }

  if (showCoupon || showClear) {
    return (
      <div className="space-y-3">
        {showCoupon && (
          <details className="group rounded-xl border border-dashed border-gray-300">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium text-gray-600 transition hover:bg-gray-50 [&::-webkit-details-marker]:hidden">
              <Tag className="size-4" aria-hidden="true" />
              Apply Promo Code
            </summary>
            <form
              onSubmit={submitCoupon}
              className="flex flex-col gap-2 border-t border-dashed border-gray-200 p-3 sm:flex-row"
            >
              <label className="sr-only" htmlFor="cart-coupon">
                Coupon code
              </label>
              <input
                id="cart-coupon"
                name="couponName"
                placeholder="Enter coupon code"
                className="h-10 min-w-0 flex-1 rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-green-600"
              />
              <button
                type="submit"
                disabled={isPending}
                className="h-10 rounded-lg bg-green-700 px-4 text-sm font-semibold text-white transition hover:bg-green-800 disabled:opacity-60"
              >
                Apply
              </button>
            </form>
            {couponMessage && (
              <span role="status" className="sr-only">
                {couponMessage}
              </span>
            )}
          </details>
        )}
        {showClear && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              if (window.confirm("Remove all products from your cart?")) {
                runAction(clearCart);
              }
            }}
            className="h-10 rounded-lg border border-gray-200 px-4 text-sm font-semibold text-gray-600 transition hover:border-red-200 hover:text-red-600 disabled:opacity-60"
          >
            Clear cart
          </button>
        )}
      </div>
    );
  }

  if (!productId || quantity === undefined) return null;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="inline-flex h-10 items-center rounded-xl border border-gray-200 bg-gray-50 p-1">
        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={isPending || quantity <= 1}
          onClick={() =>
            runAction(() => updateCartItem(productId, quantity - 1))
          }
          className="flex size-8 items-center justify-center rounded-lg bg-white text-gray-600 shadow-sm transition hover:text-green-700 disabled:opacity-40"
        >
          <Minus className="size-4" aria-hidden="true" />
        </button>
        <span className="min-w-10 text-center text-sm font-semibold text-gray-900">
          {quantity}
        </span>
        <button
          type="button"
          aria-label="Increase quantity"
          disabled={
            isPending ||
            (availableQuantity !== undefined && quantity >= availableQuantity)
          }
          onClick={() =>
            runAction(() => updateCartItem(productId, quantity + 1))
          }
          className="flex size-8 items-center justify-center rounded-lg bg-green-600 text-white shadow-sm transition hover:bg-green-700 disabled:opacity-40"
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>
      <button
        type="button"
        aria-label="Remove item from cart"
        disabled={isPending}
        onClick={() => runAction(() => removeCartItem(productId))}
        className="flex size-10 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-red-500 transition hover:bg-red-100 disabled:opacity-60"
      >
        <Trash2 className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
