"use client";

import { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FaStar } from "react-icons/fa";
import type { Product } from "@/api/types/allProductsType";
import {
  AddToCartIconButton,
  ProductCardQuickActions,
} from "@/app/_components/ProductCardActions/ProductCardActions";

export default function ProductRecommendations({
  products,
  unavailable = false,
}: {
  products: Product[];
  unavailable?: boolean;
}) {
  const productsRef = useRef<HTMLDivElement>(null);

  function scrollProducts(direction: -1 | 1) {
    productsRef.current?.scrollBy({
      left: direction * 300,
      behavior: "smooth",
    });
  }

  if (!unavailable && products.length === 0) return null;

  return (
    <section className="mx-auto mt-12 w-full max-w-[1320px] px-4 pb-10">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="relative pl-5 text-2xl font-bold text-slate-800 sm:text-3xl">
          <span className="absolute left-0 top-0 h-full w-1.5 rounded-full bg-green-600" />
          You May Also <span className="text-green-600">Like</span>
        </h2>
        {products.length > 0 && (
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => scrollProducts(-1)}
              aria-label="Show previous products"
              className="flex size-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-green-50 hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollProducts(1)}
              aria-label="Show more products"
              className="flex size-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-green-50 hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {unavailable ? (
        <p role="status" className="rounded-xl bg-gray-50 px-5 py-8 text-sm text-gray-500">
          Related products are unavailable right now.
        </p>
      ) : (
        <div
          ref={productsRef}
          aria-label="Related products"
          className="flex snap-x gap-4 overflow-x-auto scroll-smooth pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product) => {
            const discountedPrice = product.priceAfterDiscount;
            const discounted =
              typeof discountedPrice === "number" &&
              discountedPrice > 0 &&
              discountedPrice < product.price;
            const price =
              discounted && discountedPrice
                ? discountedPrice
                : product.price;
            const discount = discounted
              ? Math.round(((product.price - price) / product.price) * 100)
              : 0;

            return (
              <article
                key={product.id}
                className="group relative w-[220px] shrink-0 snap-start overflow-hidden rounded-lg border border-gray-200 bg-white transition hover:shadow-md sm:w-[240px]"
              >
                <div className="relative h-56">
                  <Link
                    href={`/products/${product.id}`}
                    aria-label={`View ${product.title}`}
                    className="flex h-full w-full items-center justify-center"
                  >
                    <img
                      src={product.imageCover}
                      alt={product.title}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                  </Link>
                  {discounted && (
                    <span className="absolute left-3 top-3 rounded bg-red-500 px-2 py-1 text-xs font-semibold text-white">
                      -{discount}%
                    </span>
                  )}
                  <ProductCardQuickActions productId={product.id} showCompare />
                </div>

                <div className="p-4">
                  <p className="mb-1 truncate text-xs text-gray-500">
                    {product.category.name}
                  </p>
                  <h3 className="mb-2 line-clamp-2 min-h-10 text-sm font-medium text-slate-800">
                    <Link
                      href={`/products/${product.id}`}
                      className="transition-colors hover:text-green-700"
                    >
                      {product.title}
                    </Link>
                  </h3>
                  <div className="mb-3 flex items-center gap-1 text-amber-400">
                    <FaStar aria-hidden="true" />
                    <span className="text-xs text-gray-500">
                      {product.ratingsAverage.toFixed(1)} ({product.ratingsQuantity})
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {price.toLocaleString()} EGP
                      </p>
                      {discounted && (
                        <p className="text-xs text-gray-400 line-through">
                          {product.price.toLocaleString()} EGP
                        </p>
                      )}
                    </div>
                    <AddToCartIconButton
                      productId={product.id}
                      disabled={product.quantity <= 0}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
