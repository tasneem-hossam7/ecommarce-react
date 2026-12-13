"use client";
import { useState, type ReactNode } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerAction } from "./actions";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

import {
  Field,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import {
  FaStar,
  FaShieldHalved,
  FaUserPlus,
} from "react-icons/fa6";
import { Eye, EyeOff } from "lucide-react";
import ServiceFeatures from "../../_components/ServiceFeatures/ServiceFeatures";
import {registerSchema, type RegisterValues,} from "@/schemas/register.schema";


export default function RegisterPage() {
   const router = useRouter();
  const [passwordValue, setPasswordValue] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      rePassword: "",
      phone: "",
    },
    mode: "onTouched",
  });

  // Password Strength

  const getPasswordStrength = () => {
    let score = 0;

    if (passwordValue.length >= 8) score++;
    if (/[A-Z]/.test(passwordValue)) score++;
    if (/[a-z]/.test(passwordValue)) score++;
    if (/[0-9]/.test(passwordValue)) score++;
    if (/[^A-Za-z0-9]/.test(passwordValue)) score++;

    return score;
  };

  const strength = getPasswordStrength();

  const strengthLabel =
    passwordValue.length === 0
      ? "Weak"
      : strength <= 2
        ? "Weak"
        : strength <= 4
          ? "Medium"
          : "Strong";

  const strengthColor =
    strength <= 2
      ? "bg-red-500"
      : strength <= 4
        ? "bg-yellow-500"
        : "bg-green-600";

  // Submit

async function onSubmit(values: RegisterValues) {
  const result = await registerAction({
    name: values.name,
    email: values.email,
    password: values.password,
    rePassword: values.rePassword,
    phone: values.phone,
  });

  if (result.success) {
    toast.success("Account created successfully!");

    form.reset();
    setPasswordValue("");

    router.replace("/login");
  } else {
    toast.error(result.message || "Registration failed");
  }
}



  return (
    <main className="min-h-full bg-white py-10">

      {/* Main Container */}

      <div className="container mx-auto px-4">

        <div className="mx-auto grid max-w-[1460px] grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-14">

          {/* LEFT SIDE */}

          <section className="pt-2 lg:pt-3">

            <h1 className="text-5xl font-bold text-slate-700 md:text-5xl">
              Welcome to{" "}
              <span className="text-green-600">FreshCart</span>
            </h1>

            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-slate-600 md:text-2xl">
              Create an account to save favorite products, manage delivery
              addresses, and keep track of your orders.
            </p>

            {/* Features */}

            <div className="mt-10 space-y-7">

              <Feature
                icon={<FaStar />}
                title="Browse Products"
                description="Explore the products currently available in the catalog."
              />

              <Feature
                icon={<FaUserPlus />}
                title="Save Favorites"
                description="Keep products you like together in your wishlist."
              />

              <Feature
                icon={<FaShieldHalved />}
                title="Manage Your Account"
                description="Update your details and saved delivery addresses."
              />

            </div>
          </section>

          {/* RIGHT SIDE - REGISTER FORM */}

          <Card className="w-full rounded-3xl border-0 p-4 shadow-lg sm:p-8 lg:p-10">

            {/* Heading */}

            <div className="mb-8 text-center">

              <h2 className="text-3xl font-bold text-slate-700">
                Create Your Account
              </h2>

              <p className="mt-2 text-slate-600">
                Start your fresh journey with us today
              </p>

            </div>

            {/* Form */}

            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-5"
            >

              {/* Name */}

              <Controller
                control={form.control}
                name="name"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>

                    <FieldLabel htmlFor="name">
                      Name*
                    </FieldLabel>

                    <Input
                      {...field}
                      id="name"
                      placeholder="Enter your name"
                      className="h-12"
                      aria-invalid={fieldState.invalid}
                    />

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}

                  </Field>
                )}
              />

              {/* Email */}

              <Controller
                control={form.control}
                name="email"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>

                    <FieldLabel htmlFor="email">
                      Email*
                    </FieldLabel>

                    <Input
                      {...field}
                      id="email"
                      type="email"
                      placeholder="ali@example.com"
                      className="h-12"
                      aria-invalid={fieldState.invalid}
                    />

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}

                  </Field>
                )}
              />

              {/* Password */}

              <Controller
                control={form.control}
                name="password"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>

                    <FieldLabel htmlFor="password">
                      Password*
                    </FieldLabel>

                    <div className="relative">
                      <Input
                        {...field}
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="create a strong password"
                        className="h-12 pr-12"
                        aria-invalid={fieldState.invalid}
                        onChange={(event) => {
                          field.onChange(event);
                          setPasswordValue(event.target.value);
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((visible) => !visible)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        aria-pressed={showPassword}
                        className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-2 focus-visible:outline-green-600"
                      >
                        {showPassword ? (
                          <EyeOff className="size-5" aria-hidden="true" />
                        ) : (
                          <Eye className="size-5" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}

                    {/* Password Strength */}

                    <div className="pt-1">

                      <div className="flex items-center gap-3">

                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">

                          <div
                            className={`h-full rounded-full transition-all duration-300 ${strengthColor}`}
                            style={{
                              width: `${(strength / 5) * 100}%`,
                            }}
                          />

                        </div>

                        <span className="text-sm text-slate-600">
                          {strengthLabel}
                        </span>

                      </div>

                      <p className="mt-2 text-xs text-slate-500">
                        Must be at least 8 characters with uppercase,
                        lowercase, numbers and symbols
                      </p>

                    </div>

                  </Field>
                )}
              />

              {/* Confirm Password */}

              <Controller
                control={form.control}
                name="rePassword"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>

                    <FieldLabel htmlFor="rePassword">
                      Confirm Password*
                    </FieldLabel>

                    <div className="relative">
                      <Input
                        {...field}
                        id="rePassword"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="confirm your password"
                        className="h-12 pr-12"
                        aria-invalid={fieldState.invalid}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword((visible) => !visible)
                        }
                        aria-label={
                          showConfirmPassword
                            ? "Hide confirm password"
                            : "Show confirm password"
                        }
                        aria-pressed={showConfirmPassword}
                        className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-2 focus-visible:outline-green-600"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="size-5" aria-hidden="true" />
                        ) : (
                          <Eye className="size-5" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}

                  </Field>
                )}
              />

              {/* Phone */}

              <Controller
                control={form.control}
                name="phone"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>

                    <FieldLabel htmlFor="phone">
                      Phone Number*
                    </FieldLabel>

                    <Input
                      {...field}
                      id="phone"
                      type="tel"
                      placeholder="+20 123 456 7890"
                      className="h-12"
                      aria-invalid={fieldState.invalid}
                    />

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}

                  </Field>
                )}
              />

              {/* Submit Button */}

              <Button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="h-13 w-full bg-green-600 text-base font-semibold hover:bg-green-700"
              >
                <FaUserPlus className="mr-2" />
                Create My Account
              </Button>

            </form>

            <Separator className="my-6" />

            {/* Login Link */}

            <p className="py-3 text-center text-slate-600">
              Already have an account?{" "}

              <a
                href="/login"
                className="font-medium text-green-600 hover:underline"
              >
                Sign In
              </a>
            </p>

          </Card>

        </div>

      </div>

      <ServiceFeatures/>


    </main>

  );

}

// Feature Component

function Feature({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-3">

      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-green-100 text-xl text-green-600">
        {icon}
      </div>

      <div>

        <h3 className="text-lg font-semibold text-slate-700">
          {title}
        </h3>

        <p className="mt-1 text-slate-600">
          {description}
        </p>

      </div>

    </div>
    
  );
}

