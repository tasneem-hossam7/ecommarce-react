"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Pencil } from "lucide-react";
import { changeAccountPassword, updateAccountDetails } from "./actions";

type SettingsFormProps = {
  name: string;
  email: string;
  phone: string;
};

type ActionMessage = {
  success: boolean;
  text: string;
};

function PasswordField({
  name,
  label,
  autoComplete,
  minLength,
  className = "",
}: {
  name: string;
  label: string;
  autoComplete: string;
  minLength: number;
  className?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label className={`text-sm font-medium text-gray-700 ${className}`}>
      {label}
      <span className="relative mt-2 block">
        <input
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          required
          minLength={minLength}
          className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 pr-12 font-normal outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-gray-400 transition hover:text-green-700"
        >
          {visible ? (
            <EyeOff className="size-4" aria-hidden="true" />
          ) : (
            <Eye className="size-4" aria-hidden="true" />
          )}
        </button>
      </span>
    </label>
  );
}

export default function SettingsForms({ name, email, phone }: SettingsFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isProfileEditing, setIsProfileEditing] = useState(false);
  const profileFormRef = useRef<HTMLFormElement>(null);
  const [accountMessage, setAccountMessage] = useState<ActionMessage | null>(null);
  const [passwordMessage, setPasswordMessage] = useState<ActionMessage | null>(null);

  function submitAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await updateAccountDetails(formData);
      setAccountMessage({ success: result.success, text: result.message });
      if (result.success) {
        setIsProfileEditing(false);
        router.refresh();
      }
    });
  }

  function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const result = await changeAccountPassword(formData);
      setPasswordMessage({ success: result.success, text: result.message });
      if (result.success) form.reset();
    });
  }

  function cancelProfileEdit() {
    profileFormRef.current?.reset();
    setAccountMessage(null);
    setIsProfileEditing(false);
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Profile Information</h2>
            <p className="mt-1 text-sm text-gray-500">
              Update your personal information.
            </p>
          </div>
          {!isProfileEditing && (
            <button
              type="button"
              onClick={() => {
                setAccountMessage(null);
                setIsProfileEditing(true);
              }}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-green-200 hover:bg-green-50 hover:text-green-700"
            >
              <Pencil className="size-4" aria-hidden="true" />
              Edit Profile
            </button>
          )}
        </header>
        <form
          ref={profileFormRef}
          onSubmit={submitAccount}
          className="mt-6 grid gap-5 sm:grid-cols-2"
        >
          <label className="text-sm font-medium text-gray-700">
            Full name
            <input
              name="name"
              required
              minLength={3}
              disabled={!isProfileEditing || isPending}
              defaultValue={name}
              className="mt-2 h-11 w-full rounded-xl border border-gray-200 px-3 font-normal outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 disabled:bg-gray-50 disabled:text-gray-500"
            />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Email address
            <input
              name="email"
              type="email"
              required
              disabled={!isProfileEditing || isPending}
              defaultValue={email}
              className="mt-2 h-11 w-full rounded-xl border border-gray-200 px-3 font-normal outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 disabled:bg-gray-50 disabled:text-gray-500"
            />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Phone number
            <input
              name="phone"
              type="tel"
              required
              pattern="\+?[0-9]{10,15}"
              disabled={!isProfileEditing || isPending}
              defaultValue={phone}
              placeholder="Enter your phone number"
              className="mt-2 h-11 w-full rounded-xl border border-gray-200 px-3 font-normal outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 disabled:bg-gray-50 disabled:text-gray-500"
            />
          </label>
          {accountMessage && (
            <p
              role={accountMessage.success ? "status" : "alert"}
              className={`text-sm sm:col-span-2 ${
                accountMessage.success ? "text-green-700" : "text-red-600"
              }`}
            >
              {accountMessage.text}
            </p>
          )}
          {isProfileEditing && (
            <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
              <button
                type="submit"
                disabled={isPending}
                className="min-h-11 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={cancelProfileEdit}
                className="min-h-11 rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-60"
              >
                Cancel
              </button>
            </div>
          )}
        </form>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
        <h2 className="text-xl font-semibold text-gray-900">Change password</h2>
        <p className="mt-1 text-sm text-gray-500">
          Choose a new password for your account.
        </p>
        <form onSubmit={submitPassword} className="mt-6 grid gap-5 sm:grid-cols-2">
          <PasswordField
            name="currentPassword"
            label="Current password"
            autoComplete="current-password"
            minLength={6}
            className="sm:col-span-2"
          />
          <PasswordField
            name="password"
            label="New password"
            autoComplete="new-password"
            minLength={8}
          />
          <PasswordField
            name="rePassword"
            label="Confirm new password"
            autoComplete="new-password"
            minLength={8}
          />
          {passwordMessage && (
            <p
              role={passwordMessage.success ? "status" : "alert"}
              className={`text-sm sm:col-span-2 ${
                passwordMessage.success ? "text-green-700" : "text-red-600"
              }`}
            >
              {passwordMessage.text}
            </p>
          )}
          <button
            type="submit"
            disabled={isPending}
            className="w-fit rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
          >
            {isPending ? "Updating..." : "Change Password"}
          </button>
        </form>
      </section>
    </div>
  );
}
