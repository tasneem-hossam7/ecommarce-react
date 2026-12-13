const API_BASE_URL = "https://ecommerce.routemisr.com/api";

type ApiEnvelope<T> = {
  data?: T;
};

export async function getApiData<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/${path}`, {
    ...init,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`);
  }

  const result = (await response.json()) as ApiEnvelope<T>;

  if (!("data" in result)) {
    throw new Error("API response is missing its data field");
  }

  return result.data as T;
}
