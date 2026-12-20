'use client';

import Link from 'next/link';
import { siteConfig } from '@/config/site';
import type { User } from '@/lib/auth';
import { Calendar, LayoutDashboard, LogOut, ShieldCheck } from 'lucide-react';

interface MobileNavigationProps {
  open: boolean;
  pathname: string;
  auth: boolean;
  user: User | null;
  staff: boolean;
  admin: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export default function MobileNavigation({
  open,
  pathname,
  auth,
  user,
  staff,
  admin,
  onClose,
  onLogout,
}: MobileNavigationProps) {
  if (!open) {
    return null;
  }

  const isActive = (href: string) =>
    href === '/'
      ? pathname === '/'
      : pathname === href || pathname.startsWith(`${href}/`);

  const linkClass = (href: string) =>
    `block rounded-xl px-4 py-3 text-sm font-semibold transition ${
      isActive(href)
        ? 'bg-surface-muted text-brand-secondary'
        : 'text-text-secondary hover:bg-surface-muted hover:text-brand'
    }`;

  return (
    <div className="border-t border-border bg-page py-4 md:hidden">
      <div className="space-y-1">
        {siteConfig.navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={linkClass(item.href)}
            onClick={onClose}
          >
            {item.label}
          </Link>
        ))}

        {auth && staff && (
          <Link
            href="/dashboard"
            className={linkClass('/dashboard')}
            onClick={onClose}
          >
            <span className="inline-flex items-center gap-2">
              <LayoutDashboard className="h-4 w-4" />
              Staff Dashboard
            </span>
          </Link>
        )}

        {auth && admin && (
          <Link
            href="/admin"
            className={linkClass('/admin')}
            onClick={onClose}
          >
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              Admin Panel
            </span>
          </Link>
        )}
      </div>

      <div className="my-4 h-px bg-border-subtle" />

      {auth ? (
        <div className="space-y-2">
          <div className="rounded-xl bg-surface-muted px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              Signed in as {user?.role ?? 'member'}
            </p>
            <p className="mt-1 truncate text-sm font-semibold text-text-primary">
              {user?.name}
            </p>
            {user?.email && (
              <p className="truncate text-xs text-text-muted">{user.email}</p>
            )}
          </div>

          <Link
            href="/reservations"
            onClick={onClose}
            className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-text-secondary transition hover:bg-surface-muted hover:text-brand"
          >
            <Calendar className="h-4 w-4" />
            My Reservations
          </Link>

          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-2 rounded-xl px-4 py-3 text-left text-sm font-semibold text-error transition hover:bg-error-soft"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <Link
            href="/login"
            className="block rounded-xl border border-border bg-surface px-4 py-3 text-center text-sm font-semibold text-text-primary transition hover:bg-surface-muted"
            onClick={onClose}
          >
            Login
          </Link>

          <Link
            href="/register"
            className="block rounded-xl bg-brand px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-brand-hover"
            onClick={onClose}
          >
            Register
          </Link>
        </div>
      )}
    </div>
  );
}
