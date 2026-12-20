'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isWorkspaceRoute =
    pathname.startsWith('/admin') || pathname.startsWith('/dashboard');

  if (isWorkspaceRoute) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-page text-text-primary">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
