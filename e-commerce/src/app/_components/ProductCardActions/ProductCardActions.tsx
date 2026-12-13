"use client";

import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  FaEye,
  FaHeart,
  FaRegHeart,
  FaShoppingCart,
  FaSyncAlt,
} from "react-icons/fa";
import { IoAdd } from "react-icons/io5";
import {
  addProductToCart,
  addProductToWishlist,
} from "@/app/productdetails/actions";

type ProductCardActionsProps = {
  productId: string;
  showCompare?: boolean;
};

export function ProductCardQuickActions({
  productId,
  showCompare = false,
}: ProductCardActionsProps) {
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);

  async function saveToWishlist() {
    setPending(true);
    try {
      const result = await addProductToWishlist(productId);
      if (result.success) {
        setSaved(true);
        toast.success(result.message);
      }
      else toast.error(result.message);
    } catch {
      toast.error("The wishlist service is unavailable. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="absolute right-5 top-5 z-10 flex flex-col gap-2">
      <button
        type="button"
        onClick={() => void saveToWishlist()}
        disabled={pending || saved}
        aria-label={saved ? "Added to wishlist" : "Add to wishlist"}
        className={`flex size-11 items-center justify-center rounded-full bg-white shadow-md transition hover:text-red-500 disabled:opacity-60 md:size-9 ${
          saved ? "text-red-500" : "text-slate-600"
        }`}
      >
        {saved ? (
          <FaHeart aria-hidden="true" />
        ) : (
          <FaRegHeart aria-hidden="true" />
        )}
      </button>
      {showCompare && (
        <span
          role="img"
          aria-label="Compare products"
          title="Compare"
          className="flex size-11 items-center justify-center rounded-full bg-white text-slate-600 shadow-md md:size-9"
        >
          <FaSyncAlt aria-hidden="true" />
        </span>
      )}
      <Link
        href={`/products/${productId}`}
        aria-label="View product details"
        className="flex size-11 items-center justify-center rounded-full bg-white text-slate-600 shadow-md transition hover:text-blue-500 md:size-9"
      >
        <FaEye aria-hidden="true" />
      </Link>
    </div>
  );
}

export function AddToCartIconButton({
  productId,
  label,
  disabled = false,
}: ProductCardActionsProps & { label?: string; disabled?: boolean }) {
  const [pending, setPending] = useState(false);

  async function addToCart() {
    setPending(true);
    try {
      const result = await addProductToCart(productId, 1);
      if (result.success) toast.success(result.message);
      else toast.error(result.message);
    } catch {
      toast.error("The cart service is unavailable. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void addToCart()}
      disabled={pending || disabled}
      aria-label="Add to cart"
      className={
        label
          ? "inline-flex h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-green-600 px-4 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60 md:h-9 md:flex-none"
          : "flex size-10 shrink-0 items-center justify-center rounded-full bg-green-600 text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
      }
    >
      {label ? (
        <>
          <FaShoppingCart aria-hidden="true" />
          {label}
        </>
      ) : (
        <IoAdd size={30} aria-hidden="true" />
      )}
    </button>
  );
}
