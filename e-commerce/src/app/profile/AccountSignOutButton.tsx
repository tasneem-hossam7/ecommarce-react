"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export default function AccountSignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ redirectTo: "/login" })}
      className="flex items-center gap-8 text-2xl text-red-500 transition-colors hover:text-red-600"
    >
      <LogOut className="size-8 shrink-0" aria-hidden="true" />
      Sign Out
    </button>
  );
}
