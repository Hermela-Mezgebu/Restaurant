'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Calendar,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import Logo from '@/components/branding/Logo';
import BrandName from '@/components/branding/BrandName';
import MobileNavigation from '@/components/layout/MobileNavigation';
import { siteConfig } from '@/config/site';
import {
  getUser,
  isAdmin,
  isAuthenticated,
  isStaff,
  logout,
  type User,
} from '@/lib/auth';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [authState, setAuthState] = useState<{
    auth: boolean;
    user: User | null;
    admin: boolean;
    staff: boolean;
  }>({
    auth: false,
    user: null,
    admin: false,
    staff: false,
  });

  const profileMenuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  const syncAuth = () => {
    setAuthState({
      auth: isAuthenticated(),
      user: getUser(),
      admin: isAdmin(),
      staff: isStaff(),
    });
  };

  useEffect(() => {
    setMounted(true);
    syncAuth();

    const handleAuthChange = () => syncAuth();
    window.addEventListener('dineet-auth-change', handleAuthChange);
    window.addEventListener('storage', handleAuthChange);

    return () => {
      window.removeEventListener('dineet-auth-change', handleAuthChange);
      window.removeEventListener('storage', handleAuthChange);
    };
  }, []);

  useEffect(() => {
    syncAuth();
    setMobileOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    syncAuth();
    setMobileOpen(false);
    setProfileOpen(false);
    router.push('/');
  };

  const isActive = (href: string) =>
    href === '/'
      ? pathname === '/'
      : pathname === href || pathname.startsWith(`${href}/`);

  const linkClass = (href: string) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive(href)
        ? 'bg-surface-muted text-brand-secondary'
        : 'text-text-secondary hover:bg-surface-muted hover:text-brand'
    }`;

  const auth = mounted ? authState.auth : false;
  const user = mounted ? authState.user : null;
  const admin = mounted ? authState.admin : false;
  const staff = mounted ? authState.staff : false;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-page/95 shadow-sm backdrop-blur-md">
      <nav
        aria-label="Primary navigation"
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand Logo & Name */}
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5"
            aria-label={`${siteConfig.name} home`}
            onClick={() => setMobileOpen(false)}
          >
            <Logo size="md" className="transition group-hover:scale-105" />
            <BrandName size="md" />
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden items-center gap-1 md:flex">
            {siteConfig.navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={linkClass(item.href)}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Desktop Actions / Account */}
          <div className="hidden items-center gap-3 md:flex">
            <ThemeToggle />

            <div className="h-6 w-px bg-border-subtle" />

            {auth ? (
              <div className="relative" ref={profileMenuRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((open) => !open)}
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-sm font-semibold text-text-primary shadow-sm transition hover:border-brand-secondary hover:bg-surface-muted"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                    {user?.name?.charAt(0).toUpperCase() || (
                      <UserIcon className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <span className="max-w-[140px] truncate">{user?.name || 'Account'}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-text-muted transition-transform ${
                      profileOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {profileOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-border bg-surface shadow-xl"
                  >
                    <div className="border-b border-border-subtle bg-surface-muted px-4 py-3">
                      <p className="truncate text-sm font-semibold text-text-primary">
                        {user?.name}
                      </p>
                      {user?.email && (
                        <p className="truncate text-xs text-text-muted">
                          {user.email}
                        </p>
                      )}
                      <span className="mt-1.5 inline-block rounded-full bg-brand/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand">
                        {user?.role || 'diner'}
                      </span>
                    </div>

                    <div className="p-1.5">
                      <Link
                        href="/reservations"
                        role="menuitem"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-text-secondary transition hover:bg-surface-muted hover:text-text-primary"
                      >
                        <Calendar className="h-4 w-4 text-brand-secondary" />
                        My Reservations
                      </Link>

                      {staff && (
                        <Link
                          href="/dashboard"
                          role="menuitem"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-text-secondary transition hover:bg-surface-muted hover:text-text-primary"
                        >
                          <LayoutDashboard className="h-4 w-4 text-brand-secondary" />
                          Staff Dashboard
                        </Link>
                      )}

                      {admin && (
                        <Link
                          href="/admin"
                          role="menuitem"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-text-secondary transition hover:bg-surface-muted hover:text-text-primary"
                        >
                          <ShieldCheck className="h-4 w-4 text-brand-secondary" />
                          Admin Panel
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-border-subtle p-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-error transition hover:bg-error-soft"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="rounded-xl px-3.5 py-2 text-sm font-semibold text-text-secondary transition hover:bg-surface-muted hover:text-brand"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover hover:shadow-md"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-text-primary transition hover:border-brand-secondary hover:bg-surface-muted hover:text-brand-secondary"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        <MobileNavigation
          open={mobileOpen}
          pathname={pathname}
          auth={auth}
          user={user}
          staff={staff}
          admin={admin}
          onClose={() => setMobileOpen(false)}
          onLogout={handleLogout}
        />
      </nav>
    </header>
  );
}
