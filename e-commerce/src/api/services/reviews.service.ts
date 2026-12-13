import { getApiData } from "./api.service";

export type ProductReview = {
  _id: string;
  review: string;
  rating: number;
  user?: {
    _id?: string;
    name?: string;
  };
  createdAt?: string;
};

export async function getProductReviews(
  productId: string,
): Promise<ProductReview[]> {
  const data = await getApiData<unknown>(
    `v1/products/${encodeURIComponent(productId)}/reviews`,
  );

  if (!Array.isArray(data)) {
    throw new Error("Reviews API returned an invalid response");
  }

  return data.filter(
    (review): review is ProductReview =>
      typeof review === "object" &&
      review !== null &&
      typeof (review as ProductReview)._id === "string" &&
      typeof (review as ProductReview).review === "string" &&
      typeof (review as ProductReview).rating === "number",
  );
}
