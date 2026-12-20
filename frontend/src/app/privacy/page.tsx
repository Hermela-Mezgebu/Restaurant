import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: `Privacy practices for ${siteConfig.name}.`,
};

export default function PrivacyPage() {
  return (
    <div className="bg-page text-text-primary">
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-secondary">
          Legal
        </p>
        <h1 className="mt-3 font-serif text-4xl font-bold text-text-primary">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-text-muted">
          {siteConfig.legalName} — Updated {new Date().getFullYear()}
        </p>

        <div className="mt-8 space-y-6 rounded-2xl border border-border bg-surface p-6 text-sm leading-7 text-text-secondary sm:p-8">
          <section>
            <h2 className="font-serif text-xl font-semibold text-text-primary">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              When you register or create a reservation on {siteConfig.name}, we collect the account
              and booking details you provide (such as your name, email address, party size,
              reservation date/time, and optional dining preferences).
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-semibold text-text-primary">
              2. How Your Data Is Used
            </h2>
            <p className="mt-2">
              Reservation details are shared exclusively with your selected restaurant so their host
              team and kitchen can prepare your table and accommodate dietary or occasion requests.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-semibold text-text-primary">
              3. Contact &amp; Data Inquiries
            </h2>
            <p className="mt-2">
              For privacy questions, reach out via our{' '}
              <Link href="/contact" className="font-semibold text-brand-secondary underline">
                Contact page
              </Link>{' '}
              or email {siteConfig.contact.email}.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
