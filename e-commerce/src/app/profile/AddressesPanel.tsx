"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import type { SavedAddress } from "@/api/services/account.service";
import {
  addSavedAddress,
  removeSavedAddress,
  updateSavedAddress,
} from "./actions";

const inputClass =
  "mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-normal text-gray-900 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100";

export default function AddressesPanel({
  addresses,
}: {
  addresses: SavedAddress[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const editingAddress = addresses.find((address) => address.id === editingId);
  const isFormOpen = isAdding || Boolean(editingAddress);

  function submitAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const addressId = editingAddress?.id;
    setError(null);

    startTransition(async () => {
      try {
        const result = addressId
          ? await updateSavedAddress(addressId, formData)
          : await addSavedAddress(formData);
        if (!result.success) {
          setError(result.message);
          toast.error(result.message);
          return;
        }

        toast.success(result.message);
        form.reset();
        setIsAdding(false);
        setEditingId(null);
        router.refresh();
      } catch {
        const message = "The address service is unavailable. Please try again.";
        setError(message);
        toast.error(message);
      }
    });
  }

  function deleteAddress(id: string) {
    if (!window.confirm("Remove this saved address?")) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await removeSavedAddress(id);
        if (result.success) {
          toast.success(result.message);
          if (editingId === id) setEditingId(null);
          router.refresh();
        } else {
          setError(result.message);
          toast.error(result.message);
        }
      } catch {
        const message = "The address service is unavailable. Please try again.";
        setError(message);
        toast.error(message);
      }
    });
  }

  function startAdding() {
    setEditingId(null);
    setIsAdding(true);
    setError(null);
  }

  function startEditing(addressId: string) {
    setIsAdding(false);
    setEditingId(addressId);
    setError(null);
  }

  function cancelForm() {
    setIsAdding(false);
    setEditingId(null);
    setError(null);
  }

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">My Addresses</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage the delivery addresses saved to your account.
          </p>
        </div>
        {!isFormOpen && (
          <button
            type="button"
            onClick={startAdding}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add New Address
          </button>
        )}
      </header>

      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {addresses.length === 0 && !isFormOpen ? (
        <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-10 text-center">
          <MapPin className="mx-auto size-8 text-gray-400" aria-hidden="true" />
          <h2 className="mt-3 font-semibold text-gray-900">No saved addresses</h2>
          <p className="mt-1 text-sm text-gray-500">
            Add a delivery address to make checkout quicker.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {addresses.map((address) => (
            <li
              key={address.id}
              className="flex min-w-0 items-start justify-between gap-3 rounded-xl border border-gray-200 p-4"
            >
              <div className="flex min-w-0 gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
                  <MapPin className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="break-words font-semibold text-gray-900">
                    {address.name}
                  </h2>
                  <p className="mt-1 break-words text-sm leading-6 text-gray-600">
                    {address.details}
                    <br />
                    {address.city} · {address.phone}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => startEditing(address.id)}
                  aria-label={`Edit ${address.name}`}
                  title="Edit address"
                  className="flex size-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-green-50 hover:text-green-700 disabled:opacity-50"
                >
                  <Pencil className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => deleteAddress(address.id)}
                  aria-label={`Delete ${address.name}`}
                  title="Delete address"
                  className="flex size-9 items-center justify-center rounded-lg text-gray-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {isFormOpen && (
        <form
          key={editingAddress?.id ?? "new"}
          onSubmit={submitAddress}
          className="mt-5 grid gap-4 rounded-xl border border-gray-200 bg-gray-50/60 p-4 sm:grid-cols-2 sm:p-5"
        >
          <h2 className="text-base font-semibold text-gray-900 sm:col-span-2">
            {editingAddress ? "Edit Address" : "Add New Address"}
          </h2>
          <label className="text-sm font-medium text-gray-700">
            Address name
            <input
              name="name"
              required
              minLength={2}
              defaultValue={editingAddress?.name ?? ""}
              placeholder="Home, Work..."
              className={inputClass}
            />
          </label>
          <label className="text-sm font-medium text-gray-700">
            City
            <input
              name="city"
              required
              minLength={2}
              defaultValue={editingAddress?.city ?? ""}
              className={inputClass}
            />
          </label>
          <label className="text-sm font-medium text-gray-700 sm:col-span-2">
            Address details
            <textarea
              name="details"
              required
              minLength={5}
              rows={3}
              defaultValue={editingAddress?.details ?? ""}
              className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-normal text-gray-900 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Phone
            <input
              name="phone"
              type="tel"
              required
              pattern="\+?[0-9]{10,15}"
              defaultValue={editingAddress?.phone ?? ""}
              className={inputClass}
            />
          </label>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <button
              type="submit"
              disabled={isPending}
              className="min-h-11 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending
                ? "Saving..."
                : editingAddress
                  ? "Save Changes"
                  : "Add Address"}
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={cancelForm}
              className="min-h-11 rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
