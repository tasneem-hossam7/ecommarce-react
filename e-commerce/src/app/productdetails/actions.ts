"use server";

import { revalidatePath } from "next/cache";
import {
  fetchAuthenticatedApi,
  getAuthenticatedApiToken,
} from "@/api/services/authenticatedApi.service";

type ActionResult = {
  success: boolean;
  message: string;
};

async function getErrorMessage(response: Response): Promise<string | undefined> {
  try {
    const result: unknown = await response.json();
    if (
      result &&
      typeof result === "object" &&
      "message" in result &&
      typeof result.message === "string"
    ) {
      return result.message;
    }
  } catch {
    return undefined;
  }

  return undefined;
}

async function sendCartRequest(
  token: string,
  path: string,
  method: "POST" | "PUT",
  body: Record<string, string | number>,
): Promise<ActionResult> {
  const response = await fetchAuthenticatedApi(token, `v2/cart${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    return {
      success: false,
      message:
        (await getErrorMessage(response)) ??
        `Could not update your cart (HTTP ${response.status}).`,
    };
  }

  return { success: true, message: "Product added to cart." };
}

export async function addProductToCart(
  productId: string,
  count: number,
): Promise<ActionResult> {
  if (!/^[a-f\d]{24}$/i.test(productId) || !Number.isInteger(count) || count < 1) {
    return { success: false, message: "This product quantity is invalid." };
  }

  const token = await getAuthenticatedApiToken();
  if (!token) {
    return {
      success: false,
      message: "Please sign in before adding products to your cart.",
    };
  }

  try {
    const added = await sendCartRequest(token, "", "POST", { productId });
    if (!added.success) return added;

    if (count > 1) {
      const updated = await sendCartRequest(
        token,
        `/${encodeURIComponent(productId)}`,
        "PUT",
        { count },
      );
      if (!updated.success) {
        return {
          success: false,
          message: "The product was added, but its quantity could not be updated.",
        };
      }
    }

    revalidatePath("/cart");
    return { success: true, message: "Product added to cart." };
  } catch {
    return {
      success: false,
      message: "The cart service is unavailable. Please try again.",
    };
  }
}

export async function addProductToWishlist(
  productId: string,
): Promise<ActionResult> {
  if (!/^[a-f\d]{24}$/i.test(productId)) {
    return { success: false, message: "This product is invalid." };
  }

  const token = await getAuthenticatedApiToken();
  if (!token) {
    return {
      success: false,
      message: "Please sign in before saving products to your wishlist.",
    };
  }

  try {
    const response = await fetchAuthenticatedApi(token, "v1/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });

    if (!response.ok) {
      return {
        success: false,
        message:
          (await getErrorMessage(response)) ??
          `Could not update your wishlist (HTTP ${response.status}).`,
      };
    }

    revalidatePath("/wishlist");
    return { success: true, message: "Product added to your wishlist." };
  } catch {
    return {
      success: false,
      message: "The wishlist service is unavailable. Please try again.",
    };
  }
}

export async function createProductReview(
  productId: string,
  review: string,
  rating: number,
): Promise<ActionResult> {
  if (
    !/^[a-f\d]{24}$/i.test(productId) ||
    review.trim().length < 3 ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return { success: false, message: "Enter a valid review and rating." };
  }

  const token = await getAuthenticatedApiToken();
  if (!token) {
    return { success: false, message: "Please sign in to write a review." };
  }

  try {
    const response = await fetchAuthenticatedApi(
      token,
      `v1/products/${encodeURIComponent(productId)}/reviews`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ review: review.trim(), rating }),
      },
    );
    if (!response.ok) {
      return {
        success: false,
        message: (await getErrorMessage(response)) ?? "Could not submit your review.",
      };
    }
    revalidatePath(`/products/${productId}`);
    revalidatePath(`/productdetails/${productId}`);
    return { success: true, message: "Review submitted." };
  } catch {
    return { success: false, message: "The review service is unavailable." };
  }
}

export async function updateProductReview(
  reviewId: string,
  review: string,
  rating: number,
): Promise<ActionResult> {
  if (
    !/^[a-f\d]{24}$/i.test(reviewId) ||
    review.trim().length < 3 ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return { success: false, message: "Enter valid review details." };
  }
  const token = await getAuthenticatedApiToken();
  if (!token) {
    return { success: false, message: "Please sign in again." };
  }
  try {
    const response = await fetchAuthenticatedApi(
      token,
      `v1/reviews/${encodeURIComponent(reviewId)}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ review: review.trim(), rating }),
      },
    );
    if (!response.ok) {
      return {
        success: false,
        message: (await getErrorMessage(response)) ?? "Could not update the review.",
      };
    }
    revalidatePath("/products");
    return { success: true, message: "Review updated." };
  } catch {
    return { success: false, message: "The review service is unavailable." };
  }
}

export async function deleteProductReview(
  reviewId: string,
): Promise<ActionResult> {
  if (!/^[a-f\d]{24}$/i.test(reviewId)) {
    return { success: false, message: "This review is invalid." };
  }
  const token = await getAuthenticatedApiToken();
  if (!token) {
    return { success: false, message: "Please sign in again." };
  }
  try {
    const response = await fetchAuthenticatedApi(
      token,
      `v1/reviews/${encodeURIComponent(reviewId)}`,
      { method: "DELETE" },
    );
    if (!response.ok) {
      return {
        success: false,
        message: (await getErrorMessage(response)) ?? "Could not delete the review.",
      };
    }
    revalidatePath("/products");
    return { success: true, message: "Review deleted." };
  } catch {
    return { success: false, message: "The review service is unavailable." };
  }
}
