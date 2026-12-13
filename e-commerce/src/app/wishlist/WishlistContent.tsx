"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronRight,
  Heart,
  Home,
  ShoppingCart,
} from "lucide-react";
import toast from "react-hot-toast";
import type {
  AccountResult,
  WishlistProduct,
} from "@/api/services/account.service";
import { addProductToCart } from "@/app/productdetails/actions";
import WishlistRemoveButton from "./WishlistRemoveButton";

type Props = {
  result: AccountResult<WishlistProduct[]>;
};

export default function WishlistContent({ result }: Props) {
  const [products, setProducts] = useState(
    result.status === "success" ? result.data : [],
  );

  const countText =
    result.status === "success"
      ? `${products.length} ${products.length === 1 ? "item" : "items"} saved`
      : "Save your favorites for later";

  return (
    <div className="min-w-0">
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto w-full max-w-[1480px] px-4 py-7 sm:px-6 sm:py-8 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex items-center gap-2 text-sm text-gray-500"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 transition hover:text-green-700"
            >
              <Home className="size-4" aria-hidden="true" />
              Home
            </Link>
            <ChevronRight className="size-4 text-gray-300" aria-hidden="true" />
            <span aria-current="page" className="font-medium text-gray-800">
              Wishlist
            </span>
          </nav>

          <div className="flex flex-wrap items-center gap-4">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
              <Heart className="size-6 fill-current" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                My Wishlist
              </h1>
              <p className="mt-1 text-sm text-gray-500">{countText}</p>
            </div>
          </div>
        </div>
      </header>

      <section className="min-w-0 bg-gray-50/80">
        <div className="mx-auto w-full max-w-[1480px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          {result.status === "unauthenticated" ? (
            <section className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white px-5 py-10 text-center shadow-sm">
              <span className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                <Heart className="size-7" aria-hidden="true" />
              </span>
              <h2 className="text-xl font-semibold text-gray-900">
                Sign in to view your wishlist
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Saved products are connected to your account.
              </p>
              <Link
                href="/login?callbackUrl=%2Fwishlist"
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
              >
                Sign In <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </section>
          ) : result.status === "error" ? (
            <section className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-semibold text-gray-900">
                Wishlist unavailable
              </h2>
              <p role="alert" className="mt-3 text-sm text-red-700">
                {result.message}
              </p>
              <Link
                href="/wishlist"
                className="mt-5 inline-flex font-semibold text-green-700 hover:underline"
              >
                Try again
              </Link>
            </section>
          ) : products.length === 0 ? (
            <section className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white px-5 py-10 text-center shadow-sm">
              <span className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
                <Heart className="size-7" aria-hidden="true" />
              </span>
              <h2 className="text-xl font-semibold text-gray-900">
                Your wishlist is empty
              </h2>
              <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
                Browse products and save your favorites here.
              </p>
              <Link
                href="/products"
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
              >
                Browse Products{" "}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </section>
          ) : (
            <>
              <div
                role="table"
                aria-label="Wishlist products"
                className="min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
              >
                <div
                  role="row"
                  className="hidden min-h-16 grid-cols-[minmax(0,1fr)_160px_180px_250px] items-center bg-gray-50/90 px-7 text-base font-medium text-gray-500 lg:grid"
                >
                  <span role="columnheader">Product</span>
                  <span role="columnheader" className="text-center">
                    Price
                  </span>
                  <span role="columnheader" className="text-center">
                    Status
                  </span>
                  <span role="columnheader" className="text-center">
                    Actions
                  </span>
                </div>
                <div role="rowgroup">
                  {products.map((product) => (
                    <WishlistRow
                      key={product.id}
                      product={product}
                      onRemoved={(productId) =>
                        setProducts((current) =>
                          current.filter((item) => item.id !== productId),
                        )
                      }
                    />
                  ))}
                </div>
              </div>

              <div className="mt-7">
                <Link
                  href="/products"
                  className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-green-700 transition hover:text-green-800"
                >
                  <ArrowRight
                    className="size-4 rotate-180"
                    aria-hidden="true"
                  />
                  Continue Shopping
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function WishlistRow({
  product,
  onRemoved,
}: {
  product: WishlistProduct;
  onRemoved: (productId: string) => void;
}) {
  const price =
    product.priceAfterDiscount !== undefined &&
    product.priceAfterDiscount > 0 &&
    product.priceAfterDiscount < product.price
      ? product.priceAfterDiscount
      : product.price;
  const discounted = price < product.price;
  const quantity = product.quantity;
  const hasStockInfo = typeof quantity === "number";
  const inStock = typeof quantity === "number" && quantity > 0;

  return (
    <article
      role="row"
      className="grid min-w-0 grid-cols-2 items-center gap-x-4 gap-y-4 border-t border-gray-100 p-4 first:border-t-0 sm:p-5 lg:grid-cols-[minmax(0,1fr)_160px_180px_250px] lg:gap-0 lg:px-7 lg:py-5"
    >
      <div
        role="cell"
        className="col-span-2 flex min-w-0 items-center gap-4 lg:col-span-1"
      >
        <Link
          href={`/products/${product.id}`}
          aria-label={`View ${product.title}`}
          className="flex size-[76px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-gray-50 p-2 sm:size-[92px]"
        >
          <img
            src={product.imageCover}
            alt=""
            loading="lazy"
            className="h-full w-full object-contain"
          />
        </Link>
        <div className="min-w-0">
          {product.categoryName && (
            <p className="mb-1 truncate text-xs font-medium text-gray-500">
              {product.categoryName}
            </p>
          )}
          <h2 className="line-clamp-2 text-sm font-semibold leading-5 text-gray-900 sm:text-base">
            <Link
              href={`/products/${product.id}`}
              className="transition-colors hover:text-green-700"
            >
              {product.title}
            </Link>
          </h2>
        </div>
      </div>

      <div
        role="cell"
        className="flex min-w-0 flex-col items-start gap-1 lg:items-center lg:justify-center"
      >
        <span className="text-xs font-medium text-gray-500 lg:hidden">Price</span>
        <div className="text-left lg:text-center">
          <p className="whitespace-nowrap text-sm font-bold text-gray-900 sm:text-base">
            {price.toLocaleString()} EGP
          </p>
          {discounted && (
            <p className="whitespace-nowrap text-xs text-gray-400 line-through">
              {product.price.toLocaleString()} EGP
            </p>
          )}
        </div>
      </div>

      <div
        role="cell"
        className="flex min-w-0 flex-col items-start gap-1 lg:items-center lg:justify-center"
      >
        <span className="text-xs font-medium text-gray-500 lg:hidden">
          Status
        </span>
        <span
          className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
            !hasStockInfo
              ? "bg-gray-100 text-gray-600"
              : inStock
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-600"
          }`}
        >
          {hasStockInfo && (
            <span
              className={`size-1.5 rounded-full ${
                inStock ? "bg-green-500" : "bg-red-500"
              }`}
              aria-hidden="true"
            />
          )}
          {!hasStockInfo
            ? "Stock unknown"
            : inStock
              ? "In Stock"
              : "Out of Stock"}
        </span>
      </div>

      <div
        role="cell"
        className="col-span-2 flex items-center justify-end gap-2 lg:col-span-1 lg:justify-center"
      >
        <WishlistAddToCartButton
          productId={product.id}
          disabled={hasStockInfo && !inStock}
        />
        <WishlistRemoveButton
          productId={product.id}
          onRemoved={onRemoved}
        />
      </div>
    </article>
  );
}

function WishlistAddToCartButton({
  productId,
  disabled,
}: {
  productId: string;
  disabled: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function addToCart() {
    setPending(true);
    try {
      const result = await addProductToCart(productId, 1);
      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.refresh();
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
      disabled={disabled || pending}
      className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-green-700 px-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4"
    >
      <ShoppingCart className="size-4 shrink-0" aria-hidden="true" />
      {pending ? "Adding..." : "Add to Cart"}
    </button>
  );
}
