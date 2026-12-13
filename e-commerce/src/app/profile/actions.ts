"use server";

import { revalidatePath } from "next/cache";
import {
  fetchAuthenticatedApi,
  getAuthenticatedApiToken,
} from "@/api/services/authenticatedApi.service";

type ActionResult = { success: boolean; message: string };
type AddressInput = {
  name: string;
  details: string;
  phone: string;
  city: string;
};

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

function readAddressInput(formData: FormData): AddressInput | undefined {
  const name = String(formData.get("name") ?? "").trim();
  const details = String(formData.get("details") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();

  if (
    name.length < 2 ||
    details.length < 5 ||
    !/^\+?[0-9]{10,15}$/.test(phone) ||
    city.length < 2
  ) {
    return undefined;
  }

  return { name, details, phone, city };
}

export async function addSavedAddress(formData: FormData): Promise<ActionResult> {
  const address = readAddressInput(formData);
  if (!address) {
    return { success: false, message: "Enter valid address details." };
  }

  const token = await getAuthenticatedApiToken();
  if (!token) {
    return { success: false, message: "Please sign in to save an address." };
  }

  try {
    const response = await fetchAuthenticatedApi(token, "v1/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(address),
    });
    if (!response.ok) {
      return {
        success: false,
        message:
          (await getResponseMessage(response)) ??
          `Could not save this address (HTTP ${response.status}).`,
      };
    }

    revalidatePath("/profile");
    revalidatePath("/profile/addresses");
    revalidatePath("/checkout");
    return { success: true, message: "Address saved." };
  } catch {
    return {
      success: false,
      message: "The address service is unavailable. Please try again.",
    };
  }
}

export async function updateSavedAddress(
  addressId: string,
  formData: FormData,
): Promise<ActionResult> {
  if (!/^[a-f\d]{24}$/i.test(addressId)) {
    return { success: false, message: "This address is invalid." };
  }

  const address = readAddressInput(formData);
  if (!address) {
    return { success: false, message: "Enter valid address details." };
  }

  const token = await getAuthenticatedApiToken();
  if (!token) {
    return { success: false, message: "Please sign in to update an address." };
  }

  try {
    const response = await fetchAuthenticatedApi(
      token,
      `v1/addresses/${encodeURIComponent(addressId)}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(address),
      },
    );
    if (!response.ok) {
      return {
        success: false,
        message:
          (await getResponseMessage(response)) ??
          `Could not update this address (HTTP ${response.status}).`,
      };
    }

    revalidatePath("/profile");
    revalidatePath("/profile/addresses");
    revalidatePath("/checkout");
    return { success: true, message: "Address updated." };
  } catch {
    return {
      success: false,
      message: "The address service is unavailable. Please try again.",
    };
  }
}

export async function removeSavedAddress(
  addressId: string,
): Promise<ActionResult> {
  if (!/^[a-f\d]{24}$/i.test(addressId)) {
    return { success: false, message: "This address is invalid." };
  }

  const token = await getAuthenticatedApiToken();
  if (!token) {
    return { success: false, message: "Please sign in to remove an address." };
  }

  try {
    const response = await fetchAuthenticatedApi(
      token,
      `v1/addresses/${encodeURIComponent(addressId)}`,
      { method: "DELETE" },
    );
    if (!response.ok) {
      return {
        success: false,
        message:
          (await getResponseMessage(response)) ??
          `Could not remove this address (HTTP ${response.status}).`,
      };
    }

    revalidatePath("/profile");
    revalidatePath("/profile/addresses");
    revalidatePath("/checkout");
    return { success: true, message: "Address removed." };
  } catch {
    return {
      success: false,
      message: "The address service is unavailable. Please try again.",
    };
  }
}
