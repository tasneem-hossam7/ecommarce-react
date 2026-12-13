import Link from "next/link";
import {
  FaClock,
  FaEnvelope,
  FaFacebookF,
  FaHeadset,
  FaInstagram,
  FaLinkedinIn,
  FaLocationDot,
  FaPhone,
  FaQuestion,
  FaXTwitter,
} from "react-icons/fa6";
import type { ReactNode } from "react";
import ContactForm from "./ContactForm";

function ContactCard({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-green-50 text-lg text-green-600">
        {icon}
      </span>
      <div className="min-w-0">
        <h2 className="font-semibold text-slate-900">{title}</h2>
        {children}
      </div>
    </section>
  );
}

export default function ContactPage() {
  return (
    <main className="min-h-full bg-slate-50/60">
      <section className="bg-gradient-to-r from-green-600 to-green-400 text-white">
        <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8 sm:py-12">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-sm text-white/80">
            <Link href="/" className="transition hover:text-white">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="font-medium text-white">
              Contact Us
            </span>
          </nav>

          <div className="flex items-center gap-4">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-2xl shadow-sm">
              <FaHeadset aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-3xl font-bold sm:text-4xl">Contact Us</h1>
              <p className="mt-1 text-sm text-white/90 sm:text-base">
                We&apos;d love to hear from you. Get in touch with our team.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1400px] gap-7 px-4 py-8 sm:px-8 sm:py-12 lg:grid-cols-[0.85fr_1.65fr]">
        <aside className="space-y-5" aria-label="Contact information">
          <ContactCard icon={<FaPhone aria-hidden="true" />} title="Phone">
            <p className="mt-1 text-sm text-gray-500">Mon-Fri from 8am to 6pm</p>
            <a
              href="tel:+18001234567"
              className="mt-2 inline-block font-medium text-green-600 hover:text-green-700"
            >
              +1 (800) 123-4567
            </a>
          </ContactCard>

          <ContactCard icon={<FaEnvelope aria-hidden="true" />} title="Email">
            <p className="mt-1 text-sm text-gray-500">We&apos;ll respond within 24 hours</p>
            <a
              href="mailto:support@freshcart.com"
              className="mt-2 inline-block break-all font-medium text-green-600 hover:text-green-700"
            >
              support@freshcart.com
            </a>
          </ContactCard>

          <ContactCard icon={<FaLocationDot aria-hidden="true" />} title="Office">
            <address className="mt-1 text-sm not-italic leading-6 text-gray-500">
              123 Commerce Street
              <br />
              New York, NY 10001
              <br />
              United States
            </address>
          </ContactCard>

          <ContactCard icon={<FaClock aria-hidden="true" />} title="Business Hours">
            <p className="mt-1 text-sm leading-6 text-gray-500">
              Monday - Friday: 8am - 6pm
              <br />
              Saturday: 9am - 4pm
              <br />
              Sunday: Closed
            </p>
          </ContactCard>

          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-900">Follow Us</h2>
            <div className="mt-4 flex gap-3">
              {[
                { label: "Facebook", icon: <FaFacebookF aria-hidden="true" /> },
                { label: "X", icon: <FaXTwitter aria-hidden="true" /> },
                { label: "Instagram", icon: <FaInstagram aria-hidden="true" /> },
                { label: "LinkedIn", icon: <FaLinkedinIn aria-hidden="true" /> },
              ].map(({ label, icon }) => (
                <span
                  key={label}
                  aria-label={label}
                  title={label}
                  className="flex size-10 items-center justify-center rounded-full bg-gray-100 text-gray-500"
                >
                  {icon}
                </span>
              ))}
            </div>
          </section>
        </aside>

        <div className="space-y-5">
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-green-50 text-lg text-green-600">
                <FaHeadset aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Send us a Message
                </h2>
                <p className="text-sm text-gray-500">
                  Fill out the form and we&apos;ll get back to you
                </p>
              </div>
            </div>
            <ContactForm />
          </section>

          <section className="flex gap-4 rounded-2xl border border-green-100 bg-green-50 p-5 sm:p-6">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-lg text-green-600 shadow-sm">
              <FaQuestion aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-semibold text-slate-900">
                Looking for quick answers?
              </h2>
              <p className="mt-1 text-sm leading-6 text-gray-600">
                Check out our support team for help with orders, shipping,
                returns, and more.
              </p>
              <Link
                href="mailto:support@freshcart.com?subject=Help"
                className="mt-3 inline-block text-sm font-medium text-green-700 hover:text-green-800"
              >
                Visit Help Center <span aria-hidden="true">→</span>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
