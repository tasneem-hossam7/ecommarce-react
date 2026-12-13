import { auth } from "@/auth";
import SettingsForms from "./SettingsForms";

export default async function ProfileSettingsPage() {
  const session = await auth();

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your account information and password.
        </p>
      </div>
      <SettingsForms
        name={session?.user?.name ?? ""}
        email={session?.user?.email ?? ""}
        phone={session?.user?.phone ?? ""}
      />
    </section>
  );
}
