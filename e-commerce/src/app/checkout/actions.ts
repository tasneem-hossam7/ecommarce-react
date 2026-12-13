"use server";

import { revalidatePath } from "next/cache";
import { getCart } from "@/api/services/account.service";
import {
  fetchAuthenticatedApi,
  getAuthenticatedApiToken,
} from "@/api/services/authenticatedApi.service";
import { headers } from "next/headers";

type CheckoutAddress = {
  details: string;
  phone: string;
  city: string;
};

type ActionResult =
  | { success: true; message: string; redirectUrl?: string }
  | { success: false; message: string };

async function getApiMessage(response: Response): Promise<string | undefined> {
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function readCheckoutAddress(value: unknown): CheckoutAddress | undefined {
  if (!isRecord(value)) return undefined;
  const input = value;
  if (
    typeof input.details !== "string" ||
    typeof input.phone !== "string" ||
    typeof input.city !== "string"
  ) {
    return undefined;
  }

  const details = input.details.trim();
  const phone = input.phone.trim();
  const city = input.city.trim();
  if (
    details.length < 5 ||
    city.length < 2 ||
    !/^\+?[0-9]{10,15}$/.test(phone)
  ) {
    return undefined;
  }

  return { details, phone, city };
}

async function getCheckoutData(
  addressInput: CheckoutAddress,
): Promise<
  | { token: string; cartId: string; address: CheckoutAddress }
  | { message: string }
> {
  const address = readCheckoutAddress(addressInput);
  if (!address) {
    return {
      message: "Enter a valid city, street address, and phone number.",
    };
  }

  const token = await getAuthenticatedApiToken();
  if (!token) return { message: "Please sign in before checking out." };

  const cart = await getCart();
  if (cart.status !== "success") {
    return {
      message:
        cart.status === "error" ? cart.message : "Your session has expired.",
    };
  }
  if (cart.data.lines.length === 0 || !cart.data.cartId) {
    return { message: "Your cart is empty." };
  }

  return { token, cartId: cart.data.cartId, address };
}

export async function placeCashOrder(
  addressInput: CheckoutAddress,
): Promise<ActionResult> {
  try {
    const checkout = await getCheckoutData(addressInput);
    if ("message" in checkout) {
      return { success: false, message: checkout.message };
    }

    const response = await fetchAuthenticatedApi(
      checkout.token,
      `v2/orders/${encodeURIComponent(checkout.cartId)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingAddress: {
            details: checkout.address.details,
            phone: checkout.address.phone,
            city: checkout.address.city,
          },
        }),
      },
    );
    if (!response.ok) {
      return {
        success: false,
        message:
          (await getApiMessage(response)) ??
          `Could not place your order (HTTP ${response.status}).`,
      };
    }

    revalidatePath("/cart");
    revalidatePath("/profile/orders");
    return { success: true, message: "Your order has been placed." };
  } catch {
    return {
      success: false,
      message: "The order service is unavailable. Please try again.",
    };
  }
}

function findStripeCheckoutUrl(value: unknown): string | undefined {
  if (typeof value === "string") {
    try {
      const url = new URL(value);
      return url.protocol === "https:" &&
        url.hostname === "checkout.stripe.com"
        ? url.toString()
        : undefined;
    } catch {
      return undefined;
    }
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const url = findStripeCheckoutUrl(item);
      if (url) return url;
    }
  } else if (value && typeof value === "object") {
    for (const child of Object.values(value)) {
      const url = findStripeCheckoutUrl(child);
      if (url) return url;
    }
  }

  return undefined;
}

export async function startOnlineCheckout(
  addressInput: CheckoutAddress,
): Promise<ActionResult> {
  try {
    const checkout = await getCheckoutData(addressInput);
    if ("message" in checkout) {
      return { success: false, message: checkout.message };
    }

    const requestHeaders = await headers();
    const origin = requestHeaders.get("origin");
    const host = requestHeaders.get("host");
    const returnUrl =
      origin ??
      (host
        ? `http://${host}`
        : process.env.NEXTAUTH_URL ??
          process.env.AUTH_URL ??
          "http://localhost:3000");

    const response = await fetchAuthenticatedApi(
      checkout.token,
      `v1/orders/checkout-session/${encodeURIComponent(checkout.cartId)}?url=${encodeURIComponent(returnUrl)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingAddress: {
            details: checkout.address.details,
            phone: checkout.address.phone,
            city: checkout.address.city,
          },
        }),
      },
    );
    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      return {
        success: false,
        message:
          "The payment response format was not recognized. No redirect was made.",
      };
    }
    if (!response.ok) {
      const message =
        payload &&
        typeof payload === "object" &&
        "message" in payload &&
        typeof payload.message === "string"
          ? payload.message
          : `Could not start payment (HTTP ${response.status}).`;
      return { success: false, message };
    }

    const redirectUrl = findStripeCheckoutUrl(payload);
    if (!redirectUrl) {
      return {
        success: false,
        message:
          "The payment response did not contain a supported checkout URL. No redirect was made.",
      };
    }

    return {
      success: true,
      message: "Redirecting to secure payment.",
      redirectUrl,
    };
  } catch {
    return {
      success: false,
      message: "The payment service is unavailable. Please try again.",
    };
  }
}
