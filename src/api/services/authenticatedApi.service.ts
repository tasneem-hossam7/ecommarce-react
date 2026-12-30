import "server-only";
import { auth } from "@/auth";

const API_BASE_URL = "https://ecommerce.routemisr.com/api";

export async function getAuthenticatedApiToken(): Promise<string | null> {
  const session = await auth();
  const accessToken = session?.user?.accessToken;

  console.info("[auth diagnostic] server token lookup", {
    sessionExists: Boolean(session),
    accessTokenPresent: accessToken !== undefined,
    accessTokenType: typeof accessToken,
  });

  return typeof accessToken === "string" ? accessToken : null;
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
