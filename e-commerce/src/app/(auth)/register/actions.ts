"use server";
export async function registerAction(values: {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
}) {
  try {
    const response = await fetch(
      "https://ecommerce.routemisr.com/api/v1/auth/signup",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
        cache: "no-store",
      }
    );

    const data = await response.json();

    if (response.ok && data.message === "success") {
      return {
        success: true,
        message: "Account created successfully",
      };
    }

    return {
      success: false,
      message: data.message || "Registration failed",
    };
  } catch (error) {
    console.error("Register Error:", error);

    return {
      success: false,
      message: "Something went wrong",
    };
  }
}
