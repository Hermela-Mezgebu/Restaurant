import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'Terms and Conditions',
  description: `Terms and conditions for using ${siteConfig.name}.`,
};

export default function TermsPage() {
  return (
    <div className="bg-page text-text-primary">
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-secondary">
          Legal
        </p>
        <h1 className="mt-3 font-serif text-4xl font-bold text-text-primary">
          Terms and Conditions
        </h1>
        <p className="mt-3 text-sm text-text-muted">
          {siteConfig.legalName} — Updated {new Date().getFullYear()}
        </p>

        <div className="mt-8 space-y-6 rounded-2xl border border-border bg-surface p-6 text-sm leading-7 text-text-secondary sm:p-8">
          <section>
            <h2 className="font-serif text-xl font-semibold text-text-primary">
              1. Reservation Requests &amp; Availability
            </h2>
            <p className="mt-2">
              Table reservations submitted through {siteConfig.name} are subject to restaurant table
              availability and confirmation by the venue. Please cancel in advance if your plans
              change.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-semibold text-text-primary">
              2. Account Responsibilities
            </h2>
            <p className="mt-2">
              You are responsible for keeping your account credentials secure and providing
              accurate guest counts and contact details.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-semibold text-text-primary">
              3. Support
            </h2>
            <p className="mt-2">
              Questions about these terms? Visit our{' '}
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
