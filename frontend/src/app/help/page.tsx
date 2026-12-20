import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'Help Center',
  description: `Frequently asked questions and support guides for ${siteConfig.name}.`,
};

const faqs = [
  {
    q: 'How do I book a table?',
    a: `Browse restaurants on ${siteConfig.name}, pick your preferred venue, select your date, time, party size, and seating atmosphere, then confirm your reservation.`,
  },
  {
    q: 'Can I specify dietary requirements or special occasions?',
    a: 'Yes. During the reservation flow you can select an occasion (birthday, anniversary, Jebena gathering) and share dietary considerations such as Ye’tsom fasting preferences or allergies.',
  },
  {
    q: 'How do I cancel or review an existing reservation?',
    a: 'Sign in to your account and open the Reservations page from the navigation bar to view upcoming and past bookings or cancel eligible reservations.',
  },
  {
    q: 'What does Demo Mode mean?',
    a: 'When the Laravel backend API is temporarily offline, sample restaurant listings remain browsable for preview. Live bookings and account authentication require the backend server to be running.',
  },
];

export default function HelpPage() {
  return (
    <div className="bg-page text-text-primary">
      <section className="border-b border-border bg-surface-muted px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-secondary">
            Customer Support
          </p>
          <h1 className="mt-3 font-serif text-4xl font-bold text-text-primary sm:text-5xl">
            {siteConfig.name} Help Center
          </h1>
          <p className="mt-4 text-base text-text-secondary">
            Answers to common questions about discovering venues, managing reservations, and
            partner accounts.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="space-y-4">
          {faqs.map((faq) => (
            <div
              key={faq.q}
              className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
            >
              <h2 className="font-serif text-xl font-semibold text-text-primary">
                {faq.q}
              </h2>
              <p className="mt-2 text-sm leading-6 text-text-secondary">{faq.a}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-border bg-surface-muted p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-serif text-lg font-semibold text-text-primary">
              Still need help?
            </h3>
            <p className="text-sm text-text-secondary">
              Contact our concierge desk at {siteConfig.contact.email}.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-hover"
          >
            Contact Support
          </Link>
        </div>
      </section>
    </div>
  );
}
