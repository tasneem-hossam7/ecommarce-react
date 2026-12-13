"use server";

import { revalidatePath } from "next/cache";
import {
  fetchAuthenticatedApi,
  getAuthenticatedApiToken,
} from "@/api/services/authenticatedApi.service";

type ActionResult = { success: boolean; message: string };

async function getResponseMessage(response: Response): Promise<string | undefined> {
  try {
    const body: unknown = await response.json();
    return body &&
      typeof body === "object" &&
      "message" in body &&
      typeof body.message === "string"
      ? body.message
      : undefined;
  } catch {
    return undefined;
  }
}

export async function removeWishlistProduct(
  productId: string,
): Promise<ActionResult> {
  if (!/^[a-f\d]{24}$/i.test(productId)) {
    return { success: false, message: "This wishlist item is invalid." };
  }

  const token = await getAuthenticatedApiToken();
  if (!token) {
    return { success: false, message: "Please sign in to update your wishlist." };
  }

  try {
    const response = await fetchAuthenticatedApi(
      token,
      `v1/wishlist/${encodeURIComponent(productId)}`,
      { method: "DELETE" },
    );
    if (!response.ok) {
      return {
        success: false,
        message:
          (await getResponseMessage(response)) ??
          `Could not remove this item (HTTP ${response.status}).`,
      };
    }

    revalidatePath("/wishlist");
    return { success: true, message: "Product removed from your wishlist." };
  } catch {
    return {
      success: false,
      message: "The wishlist service is unavailable. Please try again.",
    };
  }
}
