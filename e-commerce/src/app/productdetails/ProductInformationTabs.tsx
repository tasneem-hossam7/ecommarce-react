"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Package,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import type { Product } from "@/api/types/allProductsType";
import type { ProductReview } from "@/api/services/reviews.service";
import ProductReviews from "./ProductReviews";

type TabId = "details" | "reviews" | "shipping";

export default function ProductInformationTabs({
  product,
  reviews,
  currentUserId,
  reviewsUnavailable,
}: {
  product: Product;
  reviews: ProductReview[];
  currentUserId?: string;
  reviewsUnavailable: boolean;
}) {
  const [activeTab, setActiveTab] = useState<TabId>("details");
  const tabs = [
    { id: "details" as const, label: "Product Details", icon: Package },
    {
      id: "reviews" as const,
      label: `Reviews (${product.ratingsQuantity})`,
      icon: Star,
    },
    { id: "shipping" as const, label: "Shipping & Returns", icon: Truck },
  ];

  return (
    <section className="mx-auto mt-8 w-full max-w-[1320px] overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
      <div
        role="tablist"
        aria-label="Product information"
        className="flex overflow-x-auto border-b border-gray-200"
      >
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            id={`product-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            aria-controls="product-information-panel"
            tabIndex={activeTab === id ? 0 : -1}
            onClick={() => setActiveTab(id)}
            className={`flex min-h-14 shrink-0 items-center gap-2 border-b-2 px-5 text-sm font-medium transition sm:min-h-16 sm:px-7 sm:text-base ${
              activeTab === id
                ? "border-green-600 bg-green-50/60 text-green-700"
                : "border-transparent text-gray-600 hover:bg-gray-50 hover:text-green-700"
            } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-green-600`}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <div
        id="product-information-panel"
        role="tabpanel"
        aria-labelledby={`product-tab-${activeTab}`}
        className="p-5 sm:p-8"
      >
        {activeTab === "details" ? (
          <ProductDetailsPanel product={product} />
        ) : activeTab === "reviews" ? (
          <ProductReviews
            productId={product.id}
            reviews={reviews}
            currentUserId={currentUserId}
            averageRating={product.ratingsAverage}
            totalReviews={product.ratingsQuantity}
            unavailable={reviewsUnavailable}
          />
        ) : (
          <ShippingReturnsPanel />
        )}
      </div>
    </section>
  );
}

function ProductDetailsPanel({ product }: { product: Product }) {
  const hasDiscount =
    product.priceAfterDiscount !== undefined &&
    product.priceAfterDiscount > 0 &&
    product.priceAfterDiscount < product.price;
  const price =
    hasDiscount && product.priceAfterDiscount
      ? product.priceAfterDiscount
      : product.price;
  const features = [
    product.quantity > 0
      ? `${product.quantity.toLocaleString()} units currently available`
      : "Currently out of stock",
    product.ratingsQuantity > 0
      ? `Rated ${product.ratingsAverage.toFixed(1)} out of 5`
      : "No customer ratings yet",
    `Brand: ${product.brand.name}`,
    hasDiscount
      ? `Sale price: ${price.toLocaleString()} EGP`
      : `Price: ${price.toLocaleString()} EGP`,
  ];

  return (
    <>
      <h2 className="text-xl font-semibold text-slate-900">
        About this Product
      </h2>
      <p className="mt-3 text-sm leading-7 text-gray-600 sm:text-base">
        {product.description}
      </p>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <section className="rounded-lg bg-gray-50 p-4 sm:p-5">
          <h3 className="text-base font-medium text-slate-900">
            Product Information
          </h3>
          <dl className="mt-3 space-y-2.5 text-sm">
            <ProductInfoRow
              label="Category"
              value={product.category.name}
            />
            {product.subcategory[0] && (
              <ProductInfoRow
                label="Subcategory"
                value={product.subcategory[0].name}
              />
            )}
            <ProductInfoRow label="Brand" value={product.brand.name} />
            <ProductInfoRow
              label="Items Sold"
              value={product.sold.toLocaleString()}
            />
          </dl>
        </section>

        <section className="rounded-lg bg-gray-50 p-4 sm:p-5">
          <h3 className="text-base font-medium text-slate-900">Key Features</h3>
          <ul className="mt-3 space-y-2.5 text-sm text-gray-600">
            {features.map((feature) => (
              <li key={feature} className="flex items-start gap-2.5">
                <Check
                  className="mt-0.5 size-4 shrink-0 text-green-600"
                  aria-hidden="true"
                />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

function ProductInfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-gray-500">{label}</dt>
      <dd className="text-right font-medium text-slate-800">{value}</dd>
    </div>
  );
}

function ShippingReturnsPanel() {
  return (
    <>
      <div className="grid gap-5 lg:grid-cols-2">
        <PolicyCard
          icon={Truck}
          title="Shipping Information"
          points={[
            "Free shipping on orders over 500 EGP",
            "Delivery options and estimates are shown during checkout",
            "Check your order history for order updates",
          ]}
        />
        <PolicyCard
          icon={RotateCcw}
          title="Returns & Refunds"
          points={[
            "14-day return policy",
            "Contact support to confirm return eligibility",
            "Our support team can guide you through return requests",
          ]}
        />
      </div>

      <div className="mt-5 flex items-center gap-4 rounded-lg bg-gray-50 p-5">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-600">
          <ShieldCheck className="size-7" aria-hidden="true" />
        </span>
        <div>
          <h3 className="font-semibold text-slate-900">
            Secure Shopping
          </h3>
          <p className="mt-1 text-sm leading-6 text-gray-600">
            Secure payment options are available during checkout. For help with
            an order,{" "}
            <Link
              href="/contact"
              className="font-medium text-green-700 underline-offset-2 hover:underline"
            >
              contact support
            </Link>
            .
          </p>
        </div>
      </div>
    </>
  );
}

function PolicyCard({
  icon: Icon,
  title,
  points,
}: {
  icon: typeof Truck;
  title: string;
  points: string[];
}) {
  return (
    <section className="rounded-lg bg-green-50 p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <h3 className="font-semibold text-slate-900">{title}</h3>
      </div>
      <ul className="mt-4 space-y-3">
        {points.map((point) => (
          <li key={point} className="flex items-start gap-2.5 text-sm text-gray-700">
            <Check
              className="mt-0.5 size-4 shrink-0 text-green-600"
              aria-hidden="true"
            />
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
