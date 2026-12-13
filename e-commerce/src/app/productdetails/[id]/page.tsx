import type { Product } from "@/api/types/allProductsType";
import Link from "next/link";
import {
  FaChevronRight,
  FaHome,
  FaRegStar,
  FaStar,
} from "react-icons/fa";
import { getAllProduct, getProductById } from "@/api/services/allproduct.service";
import { getWishlist } from "@/api/services/account.service";
import ProductGallery from "../ProductGallery";
import ProductInformationTabs from "../ProductInformationTabs";
import ProductPurchaseControls from "../ProductPurchaseControls";
import ProductRecommendations from "../ProductRecommendations";
import {
  getProductReviews,
  type ProductReview,
} from "@/api/services/reviews.service";
import { auth } from "@/auth";

export default async function ProductDetails(
  props: { params: Promise<{ id: string }> },
) {
  const { id } = await props.params;
  let product: Product;

  try {
    product = await getProductById(id);
  } catch (error) {
    const notFound = error instanceof Error && error.message.includes("status 404");

    return (
      <div className="min-h-full bg-white px-4 py-16 sm:px-6">
        <section
          role="alert"
          className="mx-auto max-w-xl rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm"
        >
          <h1 className="text-2xl font-bold text-slate-900">
            {notFound ? "Product not found" : "Product unavailable"}
          </h1>
          <p className="mt-3 text-sm leading-6 text-gray-600">
            {notFound
              ? "This product may have been removed or the link may be incorrect."
              : "We couldn’t load this product. Please try again later."}
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
          >
            Browse Products
          </Link>
        </section>
      </div>
    );
  }

  const session = await auth();
  const wishlistPromise = session ? getWishlist() : Promise.resolve(null);
  const [reviewsResult, relatedProductsResult, wishlistResult] =
    await Promise.allSettled([
      getProductReviews(id),
      getAllProduct({ category: product.category._id, limit: "12" }),
      wishlistPromise,
    ]);

  const reviews: ProductReview[] =
    reviewsResult.status === "fulfilled" ? reviewsResult.value : [];
  const relatedProducts =
    relatedProductsResult.status === "fulfilled"
      ? relatedProductsResult.value
          .filter(
            (item) =>
              item.id !== product.id &&
              item._id !== product._id &&
              item.id !== id &&
              item._id !== id,
          )
          .slice(0, 10)
      : [];
  const wishlist =
    wishlistResult.status === "fulfilled" ? wishlistResult.value : null;
  const initiallyInWishlist = Boolean(
    wishlist?.status === "success" &&
      wishlist.data.some(
        (item) => item.id === product.id || item.id === product._id,
      ),
  );

  const images = [product.imageCover, ...product.images].filter(
    (image, index, allImages) =>
      image.length > 0 && allImages.indexOf(image) === index,
  );
  const discountedPrice = product.priceAfterDiscount;
  const hasDiscount =
    typeof discountedPrice === "number" &&
    discountedPrice > 0 &&
    discountedPrice < product.price;
  const price = hasDiscount && discountedPrice ? discountedPrice : product.price;
  const discountPercentage = hasDiscount
    ? Math.round(((product.price - price) / product.price) * 100)
    : 0;

  return (
    <div className="min-h-full bg-white px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <nav
        aria-label="Breadcrumb"
        className="mx-auto mb-6 flex w-full max-w-[1320px] flex-wrap items-center gap-2 text-sm text-gray-500"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-sm transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
        >
          <FaHome aria-hidden="true" />
          Home
        </Link>
        <FaChevronRight className="text-xs" aria-hidden="true" />
        <Link
          href={`/products?category=${encodeURIComponent(product.category._id)}`}
          className="rounded-sm transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
        >
          {product.category.name}
        </Link>
        {product.subcategory[0] && (
          <>
            <FaChevronRight className="text-xs" aria-hidden="true" />
            <Link
              href={`/products?category=${encodeURIComponent(product.category._id)}&subcategory=${encodeURIComponent(product.subcategory[0]._id)}`}
              className="rounded-sm transition hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
            >
              {product.subcategory[0].name}
            </Link>
          </>
        )}
        <FaChevronRight className="text-xs" aria-hidden="true" />
        <span className="line-clamp-1 font-medium text-gray-800">
          {product.title}
        </span>
      </nav>

      <section className="mx-auto grid w-full max-w-[1320px] gap-5 lg:grid-cols-[minmax(280px,0.8fr)_minmax(0,2.2fr)] lg:items-start lg:gap-6">
        <ProductGallery
          key={product.id}
          title={product.title}
          images={images}
        />

        <article className="min-w-0 rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7 lg:p-8">
          <div className="mb-3 flex flex-wrap gap-2">
            <Link
              href={`/products?category=${encodeURIComponent(product.category._id)}`}
              className="rounded-full bg-green-50 px-3 py-1.5 text-sm font-medium text-green-700 transition hover:bg-green-100"
            >
              {product.category.name}
            </Link>
            <Link
              href={`/products?brand=${encodeURIComponent(product.brand._id)}`}
              className="rounded-full bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-200"
            >
              {product.brand.name}
            </Link>
          </div>

          <h1 className="text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">
            {product.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div
              className="flex gap-1 text-base text-amber-400"
              aria-label={`${product.ratingsAverage} out of 5 stars`}
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <span key={star}>
                  {star <= Math.floor(product.ratingsAverage) ? (
                    <FaStar aria-hidden="true" />
                  ) : (
                    <FaRegStar aria-hidden="true" />
                  )}
                </span>
              ))}
            </div>
            <span className="text-sm font-medium text-slate-700">
              {product.ratingsAverage.toFixed(1)}
            </span>
            <span className="text-sm text-gray-500">
              ({product.ratingsQuantity} reviews)
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span
              className={`text-3xl font-bold sm:text-4xl ${
                hasDiscount ? "text-green-600" : "text-slate-900"
              }`}
            >
              {price.toLocaleString()} EGP
            </span>
            {hasDiscount && (
              <>
                <span className="text-lg text-gray-400 line-through">
                  {product.price.toLocaleString()} EGP
                </span>
                <span className="rounded-full bg-rose-50 px-3 py-1 text-sm font-semibold text-rose-600">
                  Save {discountPercentage}%
                </span>
              </>
            )}
          </div>

          <div
            className={`mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ${
              product.quantity > 0
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-600"
            }`}
          >
            <span
              className={`size-2 rounded-full ${
                product.quantity > 0 ? "bg-green-500" : "bg-red-500"
              }`}
              aria-hidden="true"
            />
            {product.quantity > 0 ? "In Stock" : "Out of Stock"}
          </div>

          <div className="my-5 border-t border-gray-100" />
          <p className="mb-6 text-sm leading-7 text-gray-600 sm:text-base">
            {product.description}
          </p>

          <ProductPurchaseControls
            productId={product.id}
            price={price}
            stock={product.quantity}
            initiallyInWishlist={initiallyInWishlist}
          />
        </article>
      </section>

      <ProductInformationTabs
        product={product}
        reviews={reviews}
        currentUserId={session?.user?.id}
        reviewsUnavailable={reviewsResult.status === "rejected"}
      />
      <ProductRecommendations
        products={relatedProducts}
        unavailable={relatedProductsResult.status === "rejected"}
      />
    </div>
  );
}
