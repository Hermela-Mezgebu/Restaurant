import Link from 'next/link';
import { FiGrid, FiCalendar, FiSquare, FiArrowLeft } from 'react-icons/fi';
import Logo from '@/components/branding/Logo';
import BrandName from '@/components/branding/BrandName';
import ThemeToggle from '@/components/ThemeToggle';

const sidebarLinks = [
  { href: '/dashboard', label: 'Overview', icon: FiGrid },
  { href: '/dashboard#reservations', label: 'Reservations', icon: FiCalendar },
  { href: '/dashboard#tables', label: 'Tables', icon: FiSquare },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-page flex flex-col lg:flex-row">
      {/* Mobile Workspace Topbar */}
      <header className="flex items-center justify-between border-b border-border bg-surface px-4 py-3 lg:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <Logo size="sm" />
          <div>
            <BrandName size="sm" />
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-brand-secondary">
              Staff Dashboard
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-text-secondary transition hover:bg-surface-muted"
          >
            <FiArrowLeft className="h-3.5 w-3.5" />
            Main Site
          </Link>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface p-6 lg:flex">
        <Link href="/" className="mb-8 flex items-center gap-2.5">
          <Logo size="md" />
          <div>
            <BrandName size="sm" />
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-brand-secondary">
              Staff Dashboard
            </span>
          </div>
        </Link>

        <nav className="flex-1 space-y-1">
          {sidebarLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-text-secondary transition hover:bg-surface-muted hover:text-brand"
            >
              <link.icon className="h-5 w-5" />
              <span className="text-sm font-medium">{link.label}</span>
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-between border-t border-border pt-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-text-muted transition hover:text-text-secondary"
          >
            <FiArrowLeft className="h-4 w-4" />
            Back to Site
          </Link>
          <ThemeToggle />
        </div>
      </aside>

      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
