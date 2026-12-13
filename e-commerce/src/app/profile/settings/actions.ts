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

function getApiMessage(value: unknown): string | undefined {
  if (
    value &&
    typeof value === "object" &&
    "message" in value &&
    typeof value.message === "string"
  ) {
    return value.message;
  }

  return undefined;
}

export async function updateAccountDetails(
  formData: FormData,
): Promise<ActionResult> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();

  if (
    name.length < 3 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !/^\+?[0-9]{10,15}$/.test(phone)
  ) {
    return { success: false, message: "Please enter valid account details." };
  }

  const token = await getAuthenticatedApiToken();
  if (!token) {
    return {
      success: false,
      message: "Your session has expired. Please sign in again.",
    };
  }

  try {
    const response = await fetchAuthenticatedApi(token, "v1/users/updateMe/", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone }),
    });
    const result: unknown = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: getApiMessage(result) ?? "Could not update your account.",
      };
    }

    revalidatePath("/profile");
    revalidatePath("/profile/settings");
    return {
      success: true,
      message: getApiMessage(result) ?? "Account details updated.",
    };
  } catch {
    return {
      success: false,
      message: "The account service is unavailable. Please try again.",
    };
  }
}

export async function changeAccountPassword(
  formData: FormData,
): Promise<ActionResult> {
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const password = String(formData.get("password") ?? "");
  const rePassword = String(formData.get("rePassword") ?? "");

  if (
    currentPassword.length < 6 ||
    password.length < 8 ||
    password !== rePassword
  ) {
    return {
      success: false,
      message: "Check your current password and confirm the new password.",
    };
  }

  const token = await getAuthenticatedApiToken();
  if (!token) {
    return {
      success: false,
      message: "Your session has expired. Please sign in again.",
    };
  }

  try {
    const response = await fetchAuthenticatedApi(
      token,
      "v1/users/changeMyPassword",
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, password, rePassword }),
      },
    );
    const result: unknown = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: getApiMessage(result) ?? "Could not change your password.",
      };
    }

    revalidatePath("/profile/settings");
    return {
      success: true,
      message: getApiMessage(result) ?? "Password updated.",
    };
  } catch {
    return {
      success: false,
      message: "The account service is unavailable. Please try again.",
    };
  }
}
