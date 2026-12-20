import type { Metadata } from 'next';
import Link from 'next/link';
import { Award, CalendarCheck, Compass, HeartHandshake, ShieldCheck, Utensils } from 'lucide-react';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'About Us',
  description: `Learn about ${siteConfig.name} — ${siteConfig.tagline}.`,
};

const values = [
  {
    icon: Utensils,
    title: 'Curated Dining Network',
    description:
      'From heritage Ethiopian kitchens and Buna ceremonies to international bistros, every venue is reviewed for warm hospitality and culinary craft.',
  },
  {
    icon: CalendarCheck,
    title: 'Real-Time Table Availability',
    description:
      'Choose your date, party size, and seating atmosphere—window booths, garden terraces, or private mesob lounges—without guesswork.',
  },
  {
    icon: HeartHandshake,
    title: 'Personalized Occasions',
    description:
      'Share celebration milestones, dietary preferences, and Ye’tsom fasting notes directly with the kitchen before you arrive.',
  },
  {
    icon: ShieldCheck,
    title: 'Built for Guests & Operators',
    description:
      'Diners enjoy effortless reservations while restaurant hosts manage floorplans, table status, and guest requests from one unified suite.',
  },
];

export default function AboutPage() {
  return (
    <div className="bg-page text-text-primary">
      {/* Hero */}
      <section className="border-b border-border bg-surface-muted px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-5xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-brand-secondary">
            <Compass className="h-3.5 w-3.5" />
            Our Story
          </div>

          <h1 className="mt-5 font-serif text-4xl font-bold tracking-tight text-text-primary sm:text-5xl lg:text-6xl">
            Hospitality Rooted in Connection, Crafted for Today
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-text-secondary sm:text-lg">
            {siteConfig.name} ({siteConfig.legalName}) connects diners with memorable restaurants
            across {siteConfig.location}. We believe securing the right table should feel as
            welcoming as the meal itself.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/restaurants"
              className="rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover"
            >
              Explore Restaurants
            </Link>

            <Link
              href="/contact"
              className="rounded-xl border border-border bg-surface px-6 py-3 text-sm font-semibold text-text-primary transition hover:bg-surface-subtle"
            >
              Contact Our Team
            </Link>
          </div>
        </div>
      </section>

      {/* Values Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-secondary">
            Why {siteConfig.name}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-text-primary sm:text-4xl">
            One Unified Platform for Every Table
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-border bg-surface p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-secondary"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-muted text-brand">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-serif text-xl font-semibold text-text-primary">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-text-secondary">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Partner CTA */}
      <section className="border-t border-border bg-brand px-4 py-16 text-white sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-accent">
              <Award className="h-3.5 w-3.5" />
              For Restaurant Operators
            </div>
            <h2 className="mt-3 font-serif text-3xl font-bold">
              Ready to welcome more guests with {siteConfig.name}?
            </h2>
            <p className="mt-3 text-sm leading-6 text-white/80">
              Join our partner network to manage tables, confirm bookings in real time, and
              deliver tailored dining experiences.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/register"
              className="rounded-xl bg-brand-secondary px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-secondary-hover"
            >
              Create Staff Account
            </Link>
            <Link
              href="/reservations"
              className="rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              View Reservations
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
