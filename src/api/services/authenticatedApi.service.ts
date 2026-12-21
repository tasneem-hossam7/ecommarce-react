import "server-only";
import { headers } from "next/headers";
import { getToken } from "next-auth/jwt";

const API_BASE_URL = "https://ecommerce.routemisr.com/api";

export async function getAuthenticatedApiToken(): Promise<string | null> {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET is required to read the authenticated session.");
  }

  const requestHeaders = await headers();
  const cookieHeader = requestHeaders.get("cookie") ?? "";
  const secureCookie = /(?:^|;\s*)__Secure-authjs\.session-token(?:\.\d+)?=/.test(
    cookieHeader,
  );
  const token = await getToken({
    req: { headers: new Headers(requestHeaders) },
    secret,
    secureCookie,
  });

  return typeof token?.accessToken === "string" ? token.accessToken : null;
}

export async function fetchAuthenticatedApi(
  token: string,
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const requestHeaders = new Headers(init.headers);
  requestHeaders.set("token", token);

  return fetch(`${API_BASE_URL}/${path}`, {
    ...init,
    headers: requestHeaders,
    cache: "no-store",
  });
}

export async function getAuthenticatedApiUserId(
  token: string,
): Promise<string> {
  const response = await fetchAuthenticatedApi(
    token,
    "v1/auth/verifyToken",
  );
  if (!response.ok) {
    throw new Error(`Could not verify the current user (HTTP ${response.status}).`);
  }

  const payload: unknown = await response.json();
  if (!payload || typeof payload !== "object" || !("decoded" in payload)) {
    throw new Error("The token verification response is invalid.");
  }

  const decoded = payload.decoded;
  if (
    !decoded ||
    typeof decoded !== "object" ||
    !("id" in decoded) ||
    typeof decoded.id !== "string"
  ) {
    throw new Error("The token verification response has no user ID.");
  }

  return decoded.id;
}
