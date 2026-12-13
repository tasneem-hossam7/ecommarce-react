"use client";

import Link from "next/link";
import { useState } from "react";
import {
  useForm,
  type UseFormRegisterReturn,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  forgotPasswordEmailSchema,
  passwordResetCodeSchema,
  resetPasswordFormSchema,
  type ForgotPasswordEmailValues,
  type PasswordResetCodeValues,
  type ResetPasswordFormValues,
} from "@/schemas/passwordReset.schema";
import {
  requestPasswordReset,
  resetAccountPassword,
  verifyPasswordResetCode,
} from "./actions";

type RecoveryStep = "email" | "code" | "password" | "success";
type PendingAction = "request" | "resend" | "verify" | "reset";
type Notice = { success: boolean; message: string };

const fieldClassName =
  "h-14 rounded-xl border-2 border-gray-200 bg-white pl-12 pr-4 text-base placeholder:text-gray-400 focus-visible:border-green-500 focus-visible:ring-green-100";

function InlineError({
  id,
  message,
}: {
  id: string;
  message?: string;
}) {
  if (!message) return null;

  return (
    <p id={id} role="alert" className="mt-1.5 text-sm text-red-600">
      {message}
    </p>
  );
}

function PasswordField({
  id,
  label,
  placeholder,
  registration,
  error,
}: {
  id: string;
  label: string;
  placeholder: string;
  registration: UseFormRegisterReturn;
  error?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-gray-700"
      >
        {label}
      </label>
      <div className="relative">
        <LockKeyhole
          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-400"
          aria-hidden="true"
        />
        <Input
          {...registration}
          id={id}
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${fieldClassName} pr-12`}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute right-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-2 focus-visible:outline-green-600"
        >
          {visible ? (
            <EyeOff className="size-5" aria-hidden="true" />
          ) : (
            <Eye className="size-5" aria-hidden="true" />
          )}
        </button>
      </div>
      <InlineError id={`${id}-error`} message={error} />
    </div>
  );
}

function SecurityIllustration() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-[280px] w-full items-center justify-center overflow-hidden rounded-3xl bg-[#effcf4] shadow-lg shadow-green-900/10 sm:h-[340px] lg:h-[400px]"
    >
      <span className="absolute left-[6%] top-[9%] size-24 rounded-full bg-green-100/70" />
      <span className="absolute right-[13%] top-[18%] size-16 rounded-full bg-green-100/80" />
      <span className="absolute bottom-[13%] right-[8%] size-32 rounded-full bg-green-100/60" />

      <div className="relative flex items-center justify-center">
        <span className="absolute -left-16 top-6 flex size-14 -rotate-12 items-center justify-center rounded-2xl bg-white text-green-600 shadow-lg shadow-green-900/10 sm:-left-20 sm:size-16">
          <Mail className="size-6 sm:size-7" />
        </span>
        <span className="flex size-28 rotate-3 items-center justify-center rounded-[28px] bg-white shadow-xl shadow-green-900/10 sm:size-32">
          <span className="flex size-[72px] items-center justify-center rounded-[22px] bg-green-100 sm:size-20">
            <LockKeyhole className="size-10 fill-green-600 text-green-600 sm:size-12" />
          </span>
        </span>
        <span className="absolute -right-16 top-8 flex size-14 rotate-12 items-center justify-center rounded-2xl bg-white text-green-600 shadow-lg shadow-green-900/10 sm:-right-20 sm:size-16">
          <ShieldCheck className="size-7 fill-green-100 sm:size-8" />
        </span>
      </div>

      <div className="absolute bottom-[27%] flex items-center gap-3">
        <span className="size-3 rounded-full bg-green-300" />
        <span className="size-3 rounded-full bg-green-500" />
        <span className="size-3 rounded-full bg-green-700" />
      </div>
    </div>
  );
}

function SecurityHighlights() {
  const highlights = [
    { label: "Email Verification", icon: Mail },
    { label: "Secure Reset", icon: ShieldCheck },
    { label: "Encrypted", icon: LockKeyhole },
  ];

  return (
    <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-gray-500">
      {highlights.map(({ label, icon: Icon }) => (
        <li key={label} className="inline-flex items-center gap-2">
          <Icon className="size-4 text-green-600" aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );
}

function StepProgress({ activeIndex }: { activeIndex: number }) {
  const steps = [
    { label: "Email", icon: Mail },
    { label: "Verify", icon: KeyRound },
    { label: "Reset", icon: LockKeyhole },
  ];

  return (
    <ol
      aria-label={`Password reset step ${activeIndex + 1} of 3`}
      className="mb-7 flex items-center justify-center"
    >
      {steps.map(({ label, icon: Icon }, index) => {
        const complete = index < activeIndex;
        const active = index === activeIndex;

        return (
          <li key={label} className="flex items-center">
            <span
              aria-current={active ? "step" : undefined}
              aria-label={`${label}${complete ? ", complete" : active ? ", current" : ""}`}
              className={`flex size-11 shrink-0 items-center justify-center rounded-full transition ${
                complete
                  ? "bg-green-600 text-white"
                  : active
                    ? "bg-green-600 text-white ring-4 ring-green-100"
                    : "bg-gray-100 text-gray-400"
              }`}
            >
              {complete ? (
                <Check className="size-5" aria-hidden="true" />
              ) : (
                <Icon className="size-[18px]" aria-hidden="true" />
              )}
            </span>
            {index < steps.length - 1 && (
              <span
                className={`mx-2 h-0.5 w-12 sm:mx-3 sm:w-16 ${
                  index < activeIndex ? "bg-green-600" : "bg-gray-200"
                }`}
                aria-hidden="true"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<RecoveryStep>("email");
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);

  const emailForm = useForm<ForgotPasswordEmailValues>({
    resolver: zodResolver(forgotPasswordEmailSchema),
    defaultValues: { email: "" },
    mode: "onTouched",
  });
  const codeForm = useForm<PasswordResetCodeValues>({
    resolver: zodResolver(passwordResetCodeSchema),
    defaultValues: { resetCode: "" },
    mode: "onTouched",
  });
  const passwordForm = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { password: "", confirmation: "" },
    mode: "onTouched",
  });

  function showFailure(message: string) {
    setNotice({ success: false, message });
    toast.error(message);
  }

  function showSuccess(message: string) {
    if (message) {
      setNotice({ success: true, message });
      toast.success(message);
    } else {
      setNotice(null);
    }
  }

  function beginAction(action: PendingAction): boolean {
    if (pendingAction !== null) return false;

    setPendingAction(action);
    setNotice(null);
    return true;
  }

  function finishAction() {
    setPendingAction(null);
  }

  async function submitEmail(values: ForgotPasswordEmailValues) {
    if (!beginAction("request")) return;
    try {
      const result = await requestPasswordReset(values.email);
      if (!result.success) {
        showFailure(result.message);
        return;
      }

      const normalizedEmail = values.email.trim();
      setEmail(normalizedEmail);
      setVerifiedEmail(null);
      emailForm.reset({ email: normalizedEmail });
      codeForm.reset();
      setStep("code");
      showSuccess(result.message);
    } catch {
      showFailure("The password recovery service is unavailable. Please try again.");
    } finally {
      finishAction();
    }
  }

  async function resendCode() {
    if (!email) {
      showFailure("Enter your email address before requesting another code.");
      return;
    }
    if (!beginAction("resend")) return;
    try {
      const result = await requestPasswordReset(email);
      if (!result.success) {
        showFailure(result.message);
        return;
      }
      codeForm.reset();
      showSuccess(result.message);
    } catch {
      showFailure("The password recovery service is unavailable. Please try again.");
    } finally {
      finishAction();
    }
  }

  async function submitCode(values: PasswordResetCodeValues) {
    if (!beginAction("verify")) return;
    try {
      const result = await verifyPasswordResetCode(values.resetCode);
      if (!result.success) {
        showFailure(result.message);
        return;
      }

      setVerifiedEmail(email);
      setStep("password");
      showSuccess(result.message);
    } catch {
      showFailure("The verification service is unavailable. Please try again.");
    } finally {
      finishAction();
    }
  }

  async function submitPassword(values: ResetPasswordFormValues) {
    if (!email || verifiedEmail !== email) {
      setStep("code");
      showFailure("Verify your reset code before choosing a new password.");
      return;
    }
    if (!beginAction("reset")) return;
    try {
      const result = await resetAccountPassword(email, values.password);
      if (!result.success) {
        showFailure(result.message);
        return;
      }

      passwordForm.reset();
      setStep("success");
      showSuccess(result.message);
    } catch {
      showFailure("The password reset service is unavailable. Please try again.");
    } finally {
      finishAction();
    }
  }

  function changeEmail() {
    if (pendingAction !== null) return;
    setVerifiedEmail(null);
    emailForm.setValue("email", email, { shouldDirty: false });
    codeForm.reset();
    setNotice(null);
    setStep("email");
  }

  const activeIndex = step === "email" ? 0 : step === "code" ? 1 : 2;

  return (
    <main className="flex min-h-full w-full items-center justify-center overflow-x-hidden bg-gray-50/60 px-4 py-8 sm:px-6 sm:py-10 lg:py-12">
      <div className="mx-auto grid w-full min-w-0 max-w-[1100px] grid-cols-1 items-stretch gap-8 overflow-hidden rounded-3xl border border-gray-100 bg-white p-5 shadow-xl shadow-gray-900/10 sm:p-8 lg:grid-cols-2 lg:gap-10 lg:p-10">
        <section className="flex min-w-0 flex-col items-center justify-center text-center">
          <SecurityIllustration />
          <h1 className="mt-6 text-3xl font-bold tracking-tight text-gray-800 sm:text-4xl">
            Reset Your Password
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg sm:leading-8">
            Don&apos;t worry, it happens to the best of us. We&apos;ll help you
            get back into your account in no time.
          </p>
          <SecurityHighlights />
        </section>

        <section className="flex min-w-0 flex-col justify-center">
          <div className="mx-auto w-full max-w-[500px]">
            <header className="mb-7 text-center">
              <p className="text-3xl font-bold tracking-tight">
                <span className="text-green-600">Fresh</span>
                <span className="text-gray-900">Cart</span>
              </p>
              {step !== "success" && (
                <>
                  <h2 className="mt-4 text-2xl font-bold tracking-tight text-gray-800 sm:text-[26px]">
                    {step === "email"
                      ? "Forgot Password?"
                      : step === "code"
                        ? "Check Your Email"
                        : "Create New Password"}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-gray-600 sm:text-base">
                    {step === "email"
                      ? "No worries, we'll send you a reset code."
                      : step === "code"
                        ? "Enter the 6-digit code sent to"
                        : "Your new password must be different from previous passwords"}
                    {step === "code" && (
                      <span className="mt-0.5 block break-all font-medium text-gray-700">
                        {email}
                      </span>
                    )}
                  </p>
                </>
              )}
            </header>

            {step !== "success" && <StepProgress activeIndex={activeIndex} />}

            {step === "email" && (
              <form
                noValidate
                onSubmit={emailForm.handleSubmit(submitEmail)}
                className="space-y-5"
              >
                <div>
                  <label
                    htmlFor="reset-email"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-400"
                      aria-hidden="true"
                    />
                    <Input
                      id="reset-email"
                      type="email"
                      autoComplete="email"
                      placeholder="Enter your email address"
                      aria-invalid={Boolean(emailForm.formState.errors.email)}
                      aria-describedby={
                        emailForm.formState.errors.email
                          ? "reset-email-error"
                          : undefined
                      }
                      {...emailForm.register("email")}
                      className={fieldClassName}
                    />
                  </div>
                  <InlineError
                    id="reset-email-error"
                    message={emailForm.formState.errors.email?.message}
                  />
                </div>
                {notice && (
                  <p
                    role={notice.success ? "status" : "alert"}
                    className={`text-sm ${
                      notice.success ? "text-green-700" : "text-red-600"
                    }`}
                  >
                    {notice.message}
                  </p>
                )}
                <Button
                  type="submit"
                  disabled={pendingAction !== null}
                  className="h-14 w-full rounded-xl bg-green-600 text-base font-bold text-white shadow-lg shadow-green-100 hover:bg-green-700"
                >
                  {pendingAction === "request" ? "Sending..." : "Send Reset Code"}
                </Button>
                <Link
                  href="/login"
                  className="flex items-center justify-center gap-2 text-sm font-medium text-green-700 transition hover:text-green-800"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Back to Sign In
                </Link>
              </form>
            )}

            {step === "code" && (
              <form
                noValidate
                onSubmit={codeForm.handleSubmit(submitCode)}
                className="space-y-5"
              >
                <div>
                  <label
                    htmlFor="reset-code"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Verification Code
                  </label>
                  <div className="relative">
                    <ShieldCheck
                      className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-400"
                      aria-hidden="true"
                    />
                    <Input
                      id="reset-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      placeholder="• • • • • •"
                      maxLength={6}
                      aria-invalid={Boolean(codeForm.formState.errors.resetCode)}
                      aria-describedby={
                        codeForm.formState.errors.resetCode
                          ? "reset-code-error"
                          : undefined
                      }
                      {...codeForm.register("resetCode")}
                      className={`${fieldClassName} text-center tracking-[0.55em]`}
                    />
                  </div>
                  <InlineError
                    id="reset-code-error"
                    message={codeForm.formState.errors.resetCode?.message}
                  />
                </div>
                {notice && (
                  <p
                    role={notice.success ? "status" : "alert"}
                    className={`text-sm ${
                      notice.success ? "text-green-700" : "text-red-600"
                    }`}
                  >
                    {notice.message}
                  </p>
                )}
                <p className="text-center text-sm text-gray-500">
                  Didn&apos;t receive the code?{" "}
                  <button
                    type="button"
                    onClick={() => void resendCode()}
                    disabled={pendingAction !== null}
                    className="font-semibold text-green-700 hover:text-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {pendingAction === "resend" ? "Sending..." : "Resend Code"}
                  </button>
                </p>
                <Button
                  type="submit"
                  disabled={pendingAction !== null}
                  className="h-14 w-full rounded-xl bg-green-600 text-base font-bold text-white shadow-lg shadow-green-100 hover:bg-green-700"
                >
                  {pendingAction === "verify" ? "Verifying..." : "Verify Code"}
                </Button>
                <button
                  type="button"
                  onClick={changeEmail}
                  disabled={pendingAction !== null}
                  className="mx-auto flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Change email address
                </button>
              </form>
            )}

            {step === "password" && (
              <form
                noValidate
                onSubmit={passwordForm.handleSubmit(submitPassword)}
                className="space-y-5"
              >
                <PasswordField
                  id="new-password"
                  label="New Password"
                  placeholder="Enter new password"
                  registration={passwordForm.register("password")}
                  error={passwordForm.formState.errors.password?.message}
                />
                <PasswordField
                  id="confirm-password"
                  label="Confirm Password"
                  placeholder="Confirm new password"
                  registration={passwordForm.register("confirmation")}
                  error={passwordForm.formState.errors.confirmation?.message}
                />
                {notice && (
                  <p
                    role={notice.success ? "status" : "alert"}
                    className={`text-sm ${
                      notice.success ? "text-green-700" : "text-red-600"
                    }`}
                  >
                    {notice.message}
                  </p>
                )}
                <Button
                  type="submit"
                  disabled={pendingAction !== null}
                  className="h-14 w-full rounded-xl bg-green-600 text-base font-bold text-white shadow-lg shadow-green-100 hover:bg-green-700"
                >
                  {pendingAction === "reset" ? "Resetting..." : "Reset Password"}
                </Button>
              </form>
            )}

            {step === "success" && (
              <div className="py-2 text-center">
                <span className="mx-auto flex size-24 items-center justify-center rounded-full bg-green-100 text-green-600">
                  <Check className="size-12" strokeWidth={3} aria-hidden="true" />
                </span>
                <h2 className="mt-7 text-2xl font-bold tracking-tight text-gray-800 sm:text-[26px]">
                  Password Reset!
                </h2>
                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-600 sm:text-base sm:leading-7">
                  Your password has been successfully reset. You can now sign
                  in with your new password.
                </p>
                <Link
                  href="/login"
                  className="mt-7 flex h-14 w-full items-center justify-center rounded-xl bg-green-600 text-base font-bold text-white shadow-lg shadow-green-100 transition hover:bg-green-700"
                >
                  Back to Sign In
                </Link>
              </div>
            )}

            {step === "email" && (
              <div className="mt-7 border-t border-gray-100 pt-6 text-center text-sm text-gray-500">
                Remember your password?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-green-700 hover:text-green-800"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
