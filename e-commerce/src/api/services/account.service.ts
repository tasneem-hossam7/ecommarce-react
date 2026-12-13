import "server-only";
import {
  fetchAuthenticatedApi,
  getAuthenticatedApiToken,
  getAuthenticatedApiUserId,
} from "./authenticatedApi.service";

type JsonRecord = Record<string, unknown>;

export type AccountResult<T> =
  | { status: "success"; data: T }
  | { status: "unauthenticated" }
  | { status: "error"; message: string };

export type CartLine = {
  productId: string;
  title: string;
  imageCover: string;
  unitPrice: number;
  quantity: number;
  categoryName?: string;
  sku?: string;
  availableQuantity?: number;
};

export type CartData = {
  lines: CartLine[];
  totalItems: number;
  totalPrice: number;
  cartId: string | null;
};

export type WishlistProduct = {
  id: string;
  title: string;
  imageCover: string;
  price: number;
  priceAfterDiscount?: number;
  ratingsAverage?: number;
  categoryName?: string;
  quantity?: number;
};

export type SavedAddress = {
  id: string;
  name: string;
  details: string;
  phone: string;
  city: string;
};

export type UserOrder = JsonRecord;

function isRecord(value: unknown): value is JsonRecord {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function getMessage(value: unknown): string | undefined {
  return isRecord(value) && typeof value.message === "string"
    ? value.message
    : undefined;
}

async function getPayload(path: string): Promise<unknown> {
  const token = await getAuthenticatedApiToken();
  if (!token) {
    return { kind: "unauthenticated" };
  }

  const response = await fetchAuthenticatedApi(token, path);
  const payload: unknown = await response.json();
  if (!response.ok) {
    throw new Error(
      getMessage(payload) ?? `The account API returned HTTP ${response.status}.`,
    );
  }

  return { kind: "success", payload };
}

function isAccountResult(
  value: unknown,
): value is { kind: "unauthenticated" } | { kind: "success"; payload: unknown } {
  return isRecord(value) && (value.kind === "unauthenticated" || value.kind === "success");
}

function readProduct(value: unknown): WishlistProduct | undefined {
  if (!isRecord(value)) return undefined;
  const id =
    typeof value._id === "string"
      ? value._id
      : typeof value.id === "string"
        ? value.id
        : undefined;
  if (
    !id ||
    typeof value.title !== "string" ||
    typeof value.imageCover !== "string" ||
    typeof value.price !== "number"
  ) {
    return undefined;
  }

  return {
    id,
    title: value.title,
    imageCover: value.imageCover,
    price: value.price,
    ...(typeof value.priceAfterDiscount === "number"
      ? { priceAfterDiscount: value.priceAfterDiscount }
      : {}),
    ...(typeof value.ratingsAverage === "number"
      ? { ratingsAverage: value.ratingsAverage }
      : {}),
    ...(isRecord(value.category) && typeof value.category.name === "string"
      ? { categoryName: value.category.name }
      : {}),
    ...(typeof value.quantity === "number" ? { quantity: value.quantity } : {}),
  };
}

export async function getCart(): Promise<AccountResult<CartData>> {
  try {
    const result = await getPayload("v2/cart");
    if (!isAccountResult(result)) {
      return { status: "error", message: "The cart response was invalid." };
    }
    if (result.kind === "unauthenticated") {
      return { status: "unauthenticated" };
    }

    const payload = result.payload;
    if (
      !isRecord(payload) ||
      !isRecord(payload.data) ||
      !Array.isArray(payload.data.products) ||
      typeof payload.data.totalCartPrice !== "number"
    ) {
      return { status: "error", message: "The cart response format was not recognized." };
    }

    const lines: CartLine[] = [];
    for (const rawLine of payload.data.products) {
      if (!isRecord(rawLine) || !isRecord(rawLine.product)) {
        return {
          status: "error",
          message: "A cart item is missing its populated product details.",
        };
      }

      const product = rawLine.product;
      const productId =
        typeof product._id === "string"
          ? product._id
          : typeof product.id === "string"
            ? product.id
            : undefined;
      const unitPrice =
        typeof rawLine.price === "number"
          ? rawLine.price
          : typeof product.priceAfterDiscount === "number" &&
              product.priceAfterDiscount > 0 &&
              typeof product.price === "number" &&
              product.priceAfterDiscount < product.price
            ? product.priceAfterDiscount
            : product.price;

      if (
        !productId ||
        typeof product.title !== "string" ||
        typeof product.imageCover !== "string" ||
        typeof rawLine.count !== "number" ||
        !Number.isInteger(rawLine.count) ||
        rawLine.count < 1 ||
        typeof unitPrice !== "number" ||
        !Number.isFinite(unitPrice)
      ) {
        return {
          status: "error",
          message:
            "A cart item is missing its product ID, title, image, quantity, or price.",
        };
      }

      lines.push({
        productId,
        title: product.title,
        imageCover: product.imageCover,
        unitPrice,
        quantity: rawLine.count,
        ...(isRecord(product.category) &&
        typeof product.category.name === "string"
          ? { categoryName: product.category.name }
          : {}),
        ...(typeof product.sku === "string"
          ? { sku: product.sku }
          : typeof product.SKU === "string"
            ? { sku: product.SKU }
            : {}),
        ...(typeof product.quantity === "number"
          ? { availableQuantity: product.quantity }
          : {}),
      });
    }

    return {
      status: "success",
      data: {
        lines,
        totalItems:
          typeof payload.numOfCartItems === "number"
            ? payload.numOfCartItems
            : lines.reduce((total, line) => total + line.quantity, 0),
        totalPrice: payload.data.totalCartPrice,
        cartId: typeof payload.cartId === "string" ? payload.cartId : null,
      },
    };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "The cart could not be loaded.",
    };
  }
}

export async function getWishlist(): Promise<AccountResult<WishlistProduct[]>> {
  try {
    const result = await getPayload("v1/wishlist");
    if (!isAccountResult(result)) {
      return { status: "error", message: "The wishlist response was invalid." };
    }
    if (result.kind === "unauthenticated") {
      return { status: "unauthenticated" };
    }

    const payload = result.payload;
    if (!isRecord(payload) || !Array.isArray(payload.data)) {
      return {
        status: "error",
        message: "The wishlist response format was not recognized.",
      };
    }

    const products: WishlistProduct[] = [];
    for (const rawProduct of payload.data) {
      const product = readProduct(rawProduct);
      if (!product) {
        return {
          status: "error",
          message: "A wishlist product response was not recognized.",
        };
      }
      products.push(product);
    }

    return { status: "success", data: products };
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error ? error.message : "The wishlist could not be loaded.",
    };
  }
}

export async function getAddresses(): Promise<AccountResult<SavedAddress[]>> {
  try {
    const result = await getPayload("v1/addresses");
    if (!isAccountResult(result)) {
      return { status: "error", message: "The address response was invalid." };
    }
    if (result.kind === "unauthenticated") {
      return { status: "unauthenticated" };
    }

    const payload = result.payload;
    if (!isRecord(payload) || !Array.isArray(payload.data)) {
      return {
        status: "error",
        message: "The address response format was not recognized.",
      };
    }

    const addresses: SavedAddress[] = [];
    for (const address of payload.data) {
      if (
        !isRecord(address) ||
        typeof address._id !== "string" ||
        typeof address.name !== "string" ||
        typeof address.details !== "string" ||
        typeof address.phone !== "string" ||
        typeof address.city !== "string"
      ) {
        return { status: "error", message: "An address response was not recognized." };
      }
      addresses.push({
        id: address._id,
        name: address.name,
        details: address.details,
        phone: address.phone,
        city: address.city,
      });
    }

    return { status: "success", data: addresses };
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error ? error.message : "The addresses could not be loaded.",
    };
  }
}

export async function getOrders(): Promise<AccountResult<UserOrder[]>> {
  try {
    const token = await getAuthenticatedApiToken();
    if (!token) return { status: "unauthenticated" };

    const userId = await getAuthenticatedApiUserId(token);
    const response = await fetchAuthenticatedApi(
      token,
      `v1/orders/user/${encodeURIComponent(userId)}`,
    );
    const payload: unknown = await response.json();
    if (!response.ok) {
      return {
        status: "error",
        message:
          getMessage(payload) ??
          `The orders API returned HTTP ${response.status}.`,
      };
    }
    if (!Array.isArray(payload) || payload.some((order) => !isRecord(order))) {
      return {
        status: "error",
        message: "The orders response format was not recognized.",
      };
    }

    return { status: "success", data: payload };
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error ? error.message : "Your orders could not be loaded.",
    };
  }
}
