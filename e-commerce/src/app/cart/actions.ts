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

async function sendCartAction(
  path: string,
  method: "PUT" | "DELETE",
  body?: Record<string, string | number>,
): Promise<ActionResult> {
  const token = await getAuthenticatedApiToken();
  if (!token) {
    return { success: false, message: "Please sign in to update your cart." };
  }

  try {
    const response = await fetchAuthenticatedApi(token, `v2/cart${path}`, {
      method,
      ...(body
        ? {
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          }
        : {}),
    });

    if (!response.ok) {
      return {
        success: false,
        message:
          (await getResponseMessage(response)) ??
          `Could not update your cart (HTTP ${response.status}).`,
      };
    }

    revalidatePath("/cart");
    return { success: true, message: "Your cart has been updated." };
  } catch {
    return {
      success: false,
      message: "The cart service is unavailable. Please try again.",
    };
  }
}

export async function updateCartItem(
  productId: string,
  count: number,
): Promise<ActionResult> {
  if (!/^[a-f\d]{24}$/i.test(productId) || !Number.isInteger(count) || count < 1) {
    return { success: false, message: "Choose a valid product quantity." };
  }

  return sendCartAction(`/${encodeURIComponent(productId)}`, "PUT", { count });
}

export async function removeCartItem(productId: string): Promise<ActionResult> {
  if (!/^[a-f\d]{24}$/i.test(productId)) {
    return { success: false, message: "This cart item is invalid." };
  }

  return sendCartAction(`/${encodeURIComponent(productId)}`, "DELETE");
}

export async function clearCart(): Promise<ActionResult> {
  return sendCartAction("", "DELETE");
}

export async function applyCartCoupon(
  couponName: string,
): Promise<ActionResult> {
  const normalizedCoupon = couponName.trim();
  if (!normalizedCoupon) {
    return { success: false, message: "Enter a coupon code." };
  }

  const token = await getAuthenticatedApiToken();
  if (!token) {
    return { success: false, message: "Please sign in to apply a coupon." };
  }

  try {
    const response = await fetchAuthenticatedApi(token, "v2/cart/applyCoupon", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ couponName: normalizedCoupon }),
    });

    if (!response.ok) {
      return {
        success: false,
        message:
          (await getResponseMessage(response)) ??
          `Could not apply this coupon (HTTP ${response.status}).`,
      };
    }

    revalidatePath("/cart");
    return { success: true, message: "Coupon applied." };
  } catch {
    return {
      success: false,
      message: "The coupon service is unavailable. Please try again.",
    };
  }
}
