"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  Eye,
  EyeOff,
  Mail,
  Lock,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  loginSchema,
  type LoginValues,
} from "@/schemas/login.schema";

import toast from "react-hot-toast";

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginValues) {
    setServerError("");

    try {
      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      if (result?.error || !result?.ok) {
        const message =
          result?.error === "CredentialsSignin"
            ? "Invalid email or password"
            : "Unable to connect to the login service. Please try again.";
        toast.error(message);
        setServerError(message);
        return;
      }

      toast.success("Welcome back! Login successful 🎉");

      const callbackUrl = new URLSearchParams(window.location.search).get(
        "callbackUrl",
      );
      let destination = "/";

      if (callbackUrl) {
        try {
          const callback = new URL(callbackUrl, window.location.origin);
          if (callback.origin === window.location.origin) {
            destination = `${callback.pathname}${callback.search}${callback.hash}`;
          }
        } catch {
          destination = "/";
        }
      }

      router.replace(destination);
      router.refresh();
    } catch {
      const message =
        "Unable to connect to the login service. Please try again.";
      toast.error(message);
      setServerError(message);
    }
  }

  return (
    <main className="min-h-full bg-white flex items-center justify-center py-10 px-4">

      {/* Main Container */}
      <div className="container mx-auto max-w-7xl">

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">

          {/* Left Section */}
          <section className="flex flex-col items-center text-center">

            <div className="w-full max-w-[720px] overflow-hidden rounded-2xl shadow-lg">
              <img
                src="/login-illustration.png"
                alt="Fresh vegetables shopping cart"
                className="w-full h-[300px] md:h-[430px] object-cover"
              />
            </div>

            <h1 className="mt-7 text-2xl md:text-3xl font-bold text-gray-800">
              FreshCart - Your One-Stop Shop for Fresh Products
            </h1>

            <p className="mt-5 max-w-2xl text-gray-600 text-base md:text-lg leading-8">
              Sign in to manage your FreshCart account and continue shopping.
            </p>
          </section>

          {/* Right Section */}
          <section className="w-full flex justify-center">

            <div className="w-full max-w-[700px] bg-white rounded-3xl shadow-xl border border-gray-100 px-6 py-10 md:px-12 md:py-12">

              {/* Logo */}
              <div className="text-center mb-8">

                <h2 className="text-3xl font-bold">
                  <span className="text-green-600">Fresh</span>
                  <span className="text-gray-900">Cart</span>
                </h2>

                <h3 className="mt-5 text-2xl font-bold text-gray-800">
                  Welcome Back!
                </h3>

                <p className="mt-3 text-gray-600 text-base md:text-lg">
                  Sign in to continue your fresh shopping experience
                </p>

              </div>

              {/* Login Form */}
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-6"
              >

                {/* Email */}
                <div className="space-y-2">

                  <label className="text-sm font-semibold text-gray-700">
                    Email Address
                  </label>

                  <div className="relative">

                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-gray-400" />

                    <Input
                      type="email"
                      placeholder="Enter your email"
                      {...register("email")}
                      className="h-14 pl-12 text-base bg-[#edf3ff] border-2 border-gray-200 rounded-xl focus-visible:ring-green-500 focus-visible:border-green-500"
                    />

                  </div>

                  {errors.email && (
                    <p className="text-sm text-red-500">
                      {errors.email.message}
                    </p>
                  )}

                </div>

                {/* Password */}
                <div className="space-y-2">

                  <div className="flex justify-between items-center">

                    <label className="text-sm font-semibold text-gray-700">
                      Password
                    </label>

                    <Link
                      href="/forgot-password"
                      className="text-green-600 text-sm hover:text-green-700 hover:underline"
                    >
                      Forgot Password?
                    </Link>

                  </div>

                  <div className="relative">

                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-gray-400" />

                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      {...register("password")}
                      className="h-14 pl-12 pr-12 text-base bg-[#edf3ff] border-2 border-gray-200 rounded-xl focus-visible:ring-green-500 focus-visible:border-green-500"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                    >
                      {showPassword ? (
                        <EyeOff size={21} />
                      ) : (
                        <Eye size={21} />
                      )}
                    </button>

                  </div>

                  {errors.password && (
                    <p className="text-sm text-red-500">
                      {errors.password.message}
                    </p>
                  )}

                </div>

                {/* Keep me signed in */}
                <div className="flex items-center gap-3">

                  <input
                    type="checkbox"
                    id="remember"
                    className="size-5 accent-green-600 cursor-pointer"
                  />

                  <label
                    htmlFor="remember"
                    className="text-sm text-gray-600 cursor-pointer"
                  >
                    Keep me signed in
                  </label>

                </div>

                {/* Server Error */}
                {serverError && (
                  <p className="text-sm text-red-500 text-center">
                    {serverError}
                  </p>
                )}

                {/* Submit */}
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-16 bg-green-600 hover:bg-green-700 text-white text-lg font-bold rounded-xl shadow-lg shadow-green-100 transition-all"
                >
                  {isSubmitting ? "Signing In..." : "Sign In"}
                </Button>

              </form>

              {/* Register Link */}
              <div className="border-t border-gray-100 mt-9 pt-8 text-center">

                <p className="text-gray-600">
                  New to FreshCart?{" "}
                  <Link
                    href="/register"
                    className="font-bold text-green-600 hover:text-green-700 hover:underline"
                  >
                    Create an account
                  </Link>
                </p>

              </div>

            </div>

          </section>

        </div>

      </div>

    </main>
  );
}
