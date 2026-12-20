'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { siteConfig } from '@/config/site';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('reservation');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="bg-page text-text-primary">
      <section className="border-b border-border bg-surface-muted px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-secondary">
            Concierge &amp; Support
          </p>
          <h1 className="mt-3 font-serif text-4xl font-bold tracking-tight text-text-primary sm:text-5xl">
            Contact {siteConfig.name}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-text-secondary">
            Questions about a reservation, group dining, or listing your restaurant on{' '}
            {siteConfig.name}? Reach out to our hospitality support team.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Contact Details */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
              <h2 className="font-serif text-2xl font-semibold text-text-primary">
                Hospitality Desk
              </h2>
              <p className="mt-2 text-sm text-text-secondary">
                Direct assistance for diners, special occasions, and partner restaurants.
              </p>

              <div className="mt-6 space-y-5 text-sm">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-brand-secondary">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                      Email Support
                    </p>
                    <p className="mt-0.5 font-medium text-text-primary">
                      {siteConfig.contact.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-brand-secondary">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                      Phone
                    </p>
                    <p className="mt-0.5 font-medium text-text-primary">
                      {siteConfig.contact.phone}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-brand-secondary">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                      Office
                    </p>
                    <p className="mt-0.5 font-medium text-text-primary">
                      {siteConfig.contact.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-brand-secondary">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                      Hours
                    </p>
                    <p className="mt-0.5 font-medium text-text-primary">
                      {siteConfig.contact.hours}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-surface-muted p-6">
              <h3 className="font-serif text-lg font-semibold text-text-primary">
                Quick Self-Service
              </h3>
              <p className="mt-1 text-sm text-text-secondary">
                Need to review or cancel an upcoming booking?
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/reservations"
                  className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-hover"
                >
                  My Reservations
                </Link>
                <Link
                  href="/help"
                  className="rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-text-primary transition hover:bg-surface-subtle"
                >
                  Visit Help Center
                </Link>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-text-primary">
                Send Us a Message
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                Fill out the form below and our team will prepare a response.
              </p>

              {submitted ? (
                <div className="mt-6 rounded-2xl border border-success/40 bg-success-soft p-6 text-success">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                    <div>
                      <h3 className="font-semibold">Inquiry Prepared</h3>
                      <p className="mt-1 text-sm leading-6">
                        Thank you, {name}. Your message regarding{' '}
                        <span className="font-semibold">{topic}</span> has been recorded locally
                        for preview. For urgent booking assistance, please email{' '}
                        <span className="font-semibold">{siteConfig.contact.email}</span> or call{' '}
                        <span className="font-semibold">{siteConfig.contact.phone}</span>.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setMessage('');
                        }}
                        className="mt-4 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-hover"
                      >
                        Send Another Message
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Abebe Bikila"
                        className="w-full rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-sm text-text-primary outline-none transition focus:border-brand-secondary focus:ring-2 focus:ring-brand/20"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-sm text-text-primary outline-none transition focus:border-brand-secondary focus:ring-2 focus:ring-brand/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                      Topic
                    </label>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-sm text-text-primary outline-none transition focus:border-brand-secondary focus:ring-2 focus:ring-brand/20"
                    >
                      <option value="reservation">Reservation Assistance</option>
                      <option value="group">Group or Private Dining</option>
                      <option value="partner">Restaurant Partnership</option>
                      <option value="feedback">Feedback &amp; Account Support</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                      Message
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can our concierge team help you?"
                      className="w-full rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm text-text-primary outline-none transition focus:border-brand-secondary focus:ring-2 focus:ring-brand/20"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover"
                  >
                    <Send className="h-4 w-4" />
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
