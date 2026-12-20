import Link from 'next/link';
import { FiFacebook, FiInstagram, FiTwitter, FiLinkedin } from 'react-icons/fi';
import Logo from '@/components/branding/Logo';
import BrandName from '@/components/branding/BrandName';
import { siteConfig, type SocialLink } from '@/config/site';

function SocialIcon({ platform }: { platform: SocialLink['platform'] }) {
  switch (platform) {
    case 'facebook':
      return <FiFacebook className="h-4 w-4" aria-hidden="true" />;
    case 'instagram':
      return <FiInstagram className="h-4 w-4" aria-hidden="true" />;
    case 'twitter':
      return <FiTwitter className="h-4 w-4" aria-hidden="true" />;
    case 'linkedin':
      return <FiLinkedin className="h-4 w-4" aria-hidden="true" />;
  }
}

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface-muted transition-colors">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Section */}
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5"
              aria-label={`${siteConfig.name} home`}
            >
              <Logo size="md" />
              <BrandName size="md" />
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-6 text-text-secondary">
              {siteConfig.description}
            </p>

            <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-brand-secondary">
              {siteConfig.tagline}
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              {siteConfig.socialLinks.map((social) => (
                <a
                  key={social.platform}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-text-secondary transition hover:border-brand-secondary hover:bg-brand hover:text-white"
                >
                  <SocialIcon platform={social.platform} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-text-primary">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm">
              {siteConfig.footerQuickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-text-secondary transition hover:text-brand-secondary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-text-primary">
              Customer Support
            </h3>
            <ul className="space-y-2.5 text-sm">
              {siteConfig.footerSupportLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-text-secondary transition hover:text-brand-secondary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Hospitality Partners */}
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-text-primary">
              Concierge &amp; Contact
            </h3>
            <div className="space-y-2.5 text-sm text-text-secondary">
              <p>{siteConfig.contact.email}</p>
              <p>{siteConfig.contact.phone}</p>
              <p className="text-text-muted">{siteConfig.contact.address}</p>
            </div>

            <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold">
              <Link
                href="/register"
                className="text-brand-secondary transition hover:underline"
              >
                Partner With Us →
              </Link>
              <Link
                href="/dashboard"
                className="text-text-muted transition hover:text-text-primary"
              >
                Staff Portal
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-8 text-center text-sm text-text-muted sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <p>
            &copy; {year} {siteConfig.name} ({siteConfig.legalName}). All rights reserved.
          </p>

          <div className="flex items-center justify-center gap-4 text-xs sm:justify-end">
            <span>{siteConfig.location}</span>
            <span>•</span>
            <Link href="/privacy" className="transition hover:text-brand-secondary">
              Privacy
            </Link>
            <Link href="/terms" className="transition hover:text-brand-secondary">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
