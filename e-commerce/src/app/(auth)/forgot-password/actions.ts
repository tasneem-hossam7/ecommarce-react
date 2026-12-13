"use server";

import {
  forgotPasswordEmailSchema,
  passwordResetCodeSchema,
  resetPasswordRequestSchema,
} from "@/schemas/passwordReset.schema";

const API_BASE_URL = "https://ecommerce.routemisr.com/api/v1/auth";

type ActionResult = { success: boolean; message: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function getApiMessage(payload: unknown): string | undefined {
  if (!isRecord(payload)) return undefined;

  if (typeof payload.message === "string" && payload.message.trim()) {
    return payload.message.trim();
  }
  if (typeof payload.error === "string" && payload.error.trim()) {
    return payload.error.trim();
  }

  return undefined;
}

function isFailureMessage(message: string): boolean {
  return /\b(?:fail(?:ed|ure)?|error|invalid|incorrect|expired|not registered|not found|no user|no account|not verified|unable|unavailable|rejected|denied|could not|cannot|does not exist)\b/i.test(
    message,
  );
}

async function postJson(
  path: string,
  method: "POST" | "PUT",
  body: Record<string, string>,
  fallbackSuccessMessage: string,
): Promise<ActionResult> {
  try {
    const response = await fetch(`${API_BASE_URL}/${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      payload = undefined;
    }

    const apiMessage = getApiMessage(payload);

    if (!response.ok) {
      return {
        success: false,
        message: apiMessage ?? `The request failed (HTTP ${response.status}).`,
      };
    }

    const apiStatus =
      isRecord(payload) && typeof payload.status === "string"
        ? payload.status.trim().toLowerCase()
        : undefined;
    if (
      (apiStatus !== undefined && apiStatus !== "success") ||
      (apiMessage !== undefined && isFailureMessage(apiMessage))
    ) {
      return {
        success: false,
        message:
          apiMessage ??
          "The password recovery request was not confirmed by the service.",
      };
    }

    return {
      success: true,
      message: apiMessage ?? fallbackSuccessMessage,
    };
  } catch {
    return {
      success: false,
      message: "The password recovery service is unavailable. Please try again.",
    };
  }
}

export async function requestPasswordReset(email: string): Promise<ActionResult> {
  const validation = forgotPasswordEmailSchema.safeParse({ email });
  if (!validation.success) {
    return {
      success: false,
      message: validation.error.issues[0]?.message ?? "Enter a valid email address.",
    };
  }
  return postJson(
    "forgotPasswords",
    "POST",
    { email: validation.data.email },
    "Reset code sent to your email.",
  );
}

export async function verifyPasswordResetCode(
  resetCode: string,
): Promise<ActionResult> {
  const validation = passwordResetCodeSchema.safeParse({ resetCode });
  if (!validation.success) {
    return {
      success: false,
      message:
        validation.error.issues[0]?.message ??
        "Enter the 6-digit verification code.",
    };
  }
  return postJson(
    "verifyResetCode",
    "POST",
    { resetCode: validation.data.resetCode },
    "Reset code verified.",
  );
}

export async function resetAccountPassword(
  email: string,
  newPassword: string,
): Promise<ActionResult> {
  const validation = resetPasswordRequestSchema.safeParse({
    email,
    newPassword,
  });
  if (!validation.success) {
    return {
      success: false,
      message:
        validation.error.issues[0]?.message ??
        "Enter a valid email and password.",
    };
  }
  return postJson(
    "resetPassword",
    "PUT",
    {
      email: validation.data.email,
      newPassword: validation.data.newPassword,
    },
    "Password reset successfully.",
  );
}
