"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  FaBolt,
  FaHeart,
  FaMinus,
  FaPlus,
  FaRegHeart,
  FaShareAlt,
  FaShieldAlt,
  FaShoppingCart,
  FaTruck,
  FaUndo,
} from "react-icons/fa";
import {
  addProductToCart,
  addProductToWishlist,
} from "./actions";
import { removeWishlistProduct } from "@/app/wishlist/actions";

type ProductPurchaseControlsProps = {
  productId: string;
  price: number;
  stock: number;
  initiallyInWishlist: boolean;
};

export default function ProductPurchaseControls({
  productId,
  price,
  stock,
  initiallyInWishlist,
}: ProductPurchaseControlsProps) {
  const [quantity, setQuantity] = useState(1);
  const [pending, setPending] = useState(false);
  const [wishlistPending, setWishlistPending] = useState(false);
  const [saved, setSaved] = useState(initiallyInWishlist);
  const router = useRouter();

  async function toggleWishlist() {
    if (wishlistPending) return;
    setWishlistPending(true);
    try {
      const result = saved
        ? await removeWishlistProduct(productId)
        : await addProductToWishlist(productId);
      if (result.success) {
        setSaved((current) => !current);
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error("The wishlist service is unavailable. Please try again.");
    } finally {
      setWishlistPending(false);
    }
  }

  async function addToCart(buyNow = false) {
    setPending(true);
    try {
      const result = await addProductToCart(productId, quantity);
      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      if (buyNow) router.push("/cart");
      else router.refresh();
    } catch {
      toast.error("The cart service is unavailable. Please try again.");
    } finally {
      setPending(false);
    }
  }

  async function shareProduct() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Product link copied.");
    } catch {
      toast.error("Could not copy the product link.");
    }
  }

  const available = stock > 0;
  const services = [
    {
      icon: FaTruck,
      title: "Free Delivery",
      description: "Orders over 500 EGP",
    },
    {
      icon: FaUndo,
      title: "Easy Returns",
      description: "14-day return policy",
    },
    {
      icon: FaShieldAlt,
      title: "Secure Payment",
      description: "100% secure transactions",
    },
  ];

  return (
    <>
      <div className="mb-6">
        <p className="mb-2 text-sm font-medium text-slate-800">Quantity</p>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-14 w-[180px] items-center justify-between rounded-lg border border-gray-200 bg-white">
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            disabled={quantity <= 1 || pending}
            aria-label="Decrease quantity"
            className="flex size-12 items-center justify-center text-gray-500 transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 disabled:cursor-not-allowed disabled:text-gray-300"
          >
            <FaMinus aria-hidden="true" />
          </button>
          <input
            aria-label="Quantity"
            type="number"
            min={1}
            max={Math.max(stock, 1)}
            value={quantity}
            disabled={!available || pending}
            onChange={(event) => {
              const nextValue = Number(event.target.value);
              if (!Number.isInteger(nextValue)) return;
              setQuantity(Math.min(Math.max(1, nextValue), Math.max(stock, 1)));
            }}
            className="w-12 border-0 bg-transparent text-center text-base font-medium text-slate-800 outline-none"
          />
          <button
            type="button"
            onClick={() =>
              setQuantity((value) => Math.min(Math.max(stock, 1), value + 1))
            }
            disabled={!available || quantity >= stock || pending}
            aria-label="Increase quantity"
            className="flex size-12 items-center justify-center text-gray-600 transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 disabled:cursor-not-allowed disabled:text-gray-300"
          >
            <FaPlus aria-hidden="true" />
          </button>
        </div>
          <span className="text-sm text-gray-500">{stock} available</span>
        </div>
      </div>

      <div className="mb-5 flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3.5">
        <span className="text-base font-medium text-gray-600">Total Price:</span>
        <span aria-live="polite" className="text-xl font-bold text-green-600">
          {(price * quantity).toFixed(2)} EGP
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => void addToCart()}
          disabled={!available || pending}
          className="flex h-14 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 text-base font-semibold text-white shadow-sm transition hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FaShoppingCart aria-hidden="true" />
          {pending ? "Adding..." : "Add to Cart"}
        </button>

        <button
          type="button"
          onClick={() => void addToCart(true)}
          disabled={!available || pending}
          className="flex h-14 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-base font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FaBolt aria-hidden="true" />
          Buy Now
        </button>
      </div>

      <div className="mt-3 flex gap-3">
        <button
          type="button"
          onClick={() => void toggleWishlist()}
          disabled={wishlistPending}
          aria-pressed={saved}
          className={`flex h-14 min-w-0 flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium transition hover:border-red-200 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base ${
            saved ? "text-red-600" : "text-slate-700"
          }`}
        >
          {saved ? (
            <FaHeart aria-hidden="true" />
          ) : (
            <FaRegHeart aria-hidden="true" />
          )}
          {wishlistPending
            ? "Updating..."
            : saved
              ? "Remove from Wishlist"
              : "Add to Wishlist"}
        </button>
        <button
          type="button"
          onClick={() => void shareProduct()}
          aria-label="Share product"
          title="Copy product link"
          className="flex size-14 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-slate-700 transition hover:border-green-200 hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
        >
          <FaShareAlt aria-hidden="true" />
        </button>
      </div>

      <div className="mt-6 grid gap-4 border-t border-gray-100 pt-5 sm:grid-cols-3">
        {services.map(({ icon: Icon, title, description }) => (
          <div key={title} className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
              <Icon aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium text-slate-800">
                {title}
              </span>
              <span className="mt-0.5 block text-xs text-gray-500">
                {description}
              </span>
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
