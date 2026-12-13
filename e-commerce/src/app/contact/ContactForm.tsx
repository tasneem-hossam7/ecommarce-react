"use client";

import { useState, type FormEvent } from "react";
import { FaPaperPlane } from "react-icons/fa6";

export default function ContactForm() {
  const [status, setStatus] = useState("");

  function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const subject = String(formData.get("subject") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      "",
      message,
    ].join("\n");

    window.location.href = `mailto:support@freshcart.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus("Your email app will open with your message ready to send.");
  }

  return (
    <form onSubmit={submitMessage} className="mt-6 space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Full Name
          <input
            name="name"
            autoComplete="name"
            required
            placeholder="John Doe"
            className="mt-2 h-12 w-full rounded-xl border border-gray-200 bg-white px-4 font-normal text-slate-900 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-4 focus:ring-green-50"
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Email Address
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="john@example.com"
            className="mt-2 h-12 w-full rounded-xl border border-gray-200 bg-white px-4 font-normal text-slate-900 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-4 focus:ring-green-50"
          />
        </label>
      </div>

      <label className="block text-sm font-medium text-slate-700">
        Subject
        <select
          name="subject"
          required
          defaultValue=""
          className="mt-2 h-12 w-full rounded-xl border border-gray-200 bg-white px-4 font-normal text-slate-700 outline-none transition focus:border-green-500 focus:ring-4 focus:ring-green-50"
        >
          <option value="" disabled>
            Select a subject
          </option>
          <option value="Order support">Order support</option>
          <option value="Shipping and delivery">Shipping and delivery</option>
          <option value="Returns and refunds">Returns and refunds</option>
          <option value="Product question">Product question</option>
          <option value="Other inquiry">Other inquiry</option>
        </select>
      </label>

      <label className="block text-sm font-medium text-slate-700">
        Message
        <textarea
          name="message"
          required
          rows={5}
          placeholder="How can we help you?"
          className="mt-2 w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 font-normal text-slate-900 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-4 focus:ring-green-50"
        />
      </label>

      <button
        type="submit"
        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-green-600 px-6 font-semibold text-white shadow-sm transition hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
      >
        <FaPaperPlane aria-hidden="true" />
        Send Message
      </button>

      <p role="status" aria-live="polite" className="text-sm text-green-700">
        {status}
      </p>
    </form>
  );
}
