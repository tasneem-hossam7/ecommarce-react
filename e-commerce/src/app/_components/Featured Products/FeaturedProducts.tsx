
import { getAllProduct } from '@/api/services/allproduct.service';
import Link from 'next/link';
import { FaStar } from "react-icons/fa";
import type { ReactNode } from "react";

import type { ProductQuery } from "@/api/services/allproduct.service";
import type { Product } from "@/api/types/allProductsType";
import {
  AddToCartIconButton,
  ProductCardQuickActions,
} from "../ProductCardActions/ProductCardActions";

type FeaturedProductsProps = {
  categoryId?: string;
  categoryName?: string;
  query?: ProductQuery;
  title?: string;
  showHeading?: boolean;
  showCount?: boolean;
  filterPanel?: ReactNode;
  gridVariant?: "standard" | "category";
  showCompare?: boolean;
  paginationPath?: string;
};

export default async function FeaturedProducts({
  categoryId,
  categoryName,
  query,
  title,
  showHeading = true,
  showCount = false,
  filterPanel,
  gridVariant = "standard",
  showCompare = false,
  paginationPath = "/products",
}: FeaturedProductsProps) {
  let allproducts: Product[];
  try {
    allproducts = await getAllProduct(
      query ?? categoryId ?? { limit: "12" },
    );
  } catch {
    return (
      <section className="container mx-auto px-4 py-10">
        <p role="alert" className="py-10 text-center text-gray-500">
          We couldn&apos;t load products. Please try again later.
        </p>
      </section>
    );
  }

  const sectionClassName = showCount
    ? "mx-auto max-w-[1400px] px-4 py-6 md:px-8"
    : "container mx-auto px-4 py-10";

  return (
    <section className={sectionClassName}>
      {showHeading && (
        <h2 className="relative mb-16 pl-5 text-3xl font-bold text-slate-800 md:mb-12 md:text-4xl">
          <span className="absolute left-0 top-0 h-full w-1.5 bg-green-600 [clip-path:polygon(0_0,100%_10%,100%_90%,0_100%)]"></span>
          {title ? (
            title
          ) : categoryName ? (
            <>
              {categoryName} <span className="text-green-600">Products</span>
            </>
          ) : categoryId ? (
            <>
              Category <span className="text-green-600">Products</span>
            </>
          ) : (
            <>
              Featured <span className="text-green-600">Products</span>
            </>
          )}
        </h2>
      )}

      {showCount && (
        <div className="mb-6 flex items-center justify-between gap-3">
          <p className="text-base text-gray-500 sm:text-lg">
            Showing {allproducts.length} products
          </p>
          {filterPanel}
        </div>
      )}

      {showCount && (() => {
        const limit = Number(query?.limit ?? "40");
        const currentPage = Math.max(1, Number(query?.page ?? "1") || 1);
        const params = new URLSearchParams();
        if (query?.keyword) params.set("keyword", query.keyword);
        if (query?.category) params.set("category", query.category);
        if (query?.subcategory) params.set("subcategory", query.subcategory);
        if (query?.brand) params.set("brand", query.brand);
        if (query?.sort) params.set("sort", query.sort);
        if (query?.minPrice) params.set("minPrice", query.minPrice);
        if (query?.maxPrice) params.set("maxPrice", query.maxPrice);
        params.set("limit", String(limit));
        return (
          <nav
            aria-label="Product pagination"
            className="mt-8 flex items-center justify-between"
          >
            {currentPage > 1 ? (
              <Link
              href={`${paginationPath}?${new URLSearchParams({
                  ...Object.fromEntries(params),
                  page: String(currentPage - 1),
                }).toString()}`}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:border-green-600 hover:text-green-700"
              >
                Previous
              </Link>
            ) : <span />}
            {allproducts.length >= limit ? (
              <Link
                href={`${paginationPath}?${new URLSearchParams({
                  ...Object.fromEntries(params),
                  page: String(currentPage + 1),
                }).toString()}`}
                className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
              >
                Next
              </Link>
            ) : <span />}
          </nav>
        );
      })()}

      {allproducts.length === 0 ? (
        <p className="py-10 text-center text-gray-500">
          No products are available in this category right now.
        </p>
      ) : (
        <div
          className={
            gridVariant === "category"
              ? "grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
              : "grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
          }
        >
        {allproducts.map((product) => {

          const hasDiscount =
            product.priceAfterDiscount !== undefined &&
            product.priceAfterDiscount > 0 &&
            product.priceAfterDiscount < product.price;

          const discountPercentage = hasDiscount
            ? Math.round(
                ((product.price - product.priceAfterDiscount!) /
                  product.price) * 100
              )
            : 0;

          return (
              <article
                key={product.id}
                className="group overflow-hidden rounded-lg border border-gray-200 bg-white transition duration-300 hover:shadow-md"
              >
                <div className="relative h-60">
                  <Link
                    href={`/products/${product.id}`}
                    aria-label={`View ${product.title}`}
                    className="flex h-full w-full items-center justify-center"
                  >
                    <img
                      src={product.imageCover}
                      alt={product.title}
                      className="h-60 w-full bg-white object-contain"
                    />
                  </Link>

                  {hasDiscount && (
                    <span className="absolute left-3 top-3 rounded bg-red-500 px-2 py-1 text-xs font-semibold text-white">
                      -{discountPercentage}%
                    </span>
                  )}

                  <ProductCardQuickActions
                    productId={product.id}
                    showCompare={showCompare}
                  />
                </div>

                <div className="p-4">
                  <p className="mb-1 text-xs text-gray-500">
                    {product.category?.name}
                  </p>

                  <h3 className="mb-1 line-clamp-2 text-base font-medium text-slate-800">
                    <Link
                      href={`/products/${product.id}`}
                      className="transition-colors hover:text-green-700"
                    >
                      {product.title}
                    </Link>
                  </h3>

                  <div className="mb-2 flex h-6 items-center gap-1 sm:h-auto">
                    <div className="flex items-center text-yellow-400">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span key={star}>
                          {star <= Math.round(product.ratingsAverage) ? (
                            <FaStar size={15} />
                          ) : (
                            <span className="text-base leading-none text-yellow-400">
                              ☆
                            </span>
                          )}
                        </span>
                      ))}
                    </div>

                    <span className="ml-1 text-xs text-gray-500 sm:text-sm">
                      {product.ratingsAverage}
                    </span>

                    <span className="text-xs text-gray-400 sm:text-sm">
                      ({product.ratingsQuantity})
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-base font-bold sm:text-lg ${
                          hasDiscount ? "text-green-600" : "text-slate-800"
                        }`}
                      >
                        {hasDiscount
                          ? product.priceAfterDiscount
                          : product.price}{" "}
                        EGP
                      </span>

                      {hasDiscount && (
                        <span className="text-xs text-gray-500 line-through sm:text-sm">
                          {product.price} EGP
                        </span>
                      )}
                    </div>

                    <AddToCartIconButton productId={product.id} />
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
