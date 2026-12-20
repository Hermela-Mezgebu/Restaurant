export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  href: string;
  platform: 'facebook' | 'instagram' | 'twitter' | 'linkedin';
}

export const siteConfig = {
  name: 'DINEET',
  legalName: 'DINEET Hospitality Technologies',
  tagline: 'Ethiopian Hospitality Reimagined',
  description:
    'Discover premier dining destinations, explore curated menus, and reserve your perfect table effortlessly with DINEET.',
  title: 'DINEET — Restaurant Discovery & Table Reservations',
  logoPath: '/logo.svg',
  location: 'Addis Ababa, Ethiopia',
  contact: {
    email: 'support@dineet.com',
    phone: '+251 11 555 0199',
    address: 'Bole Medhanialem, Addis Ababa, Ethiopia',
    hours: 'Daily, 8:00 AM – 11:00 PM EAT',
  },
  navItems: [
    { label: 'Home', href: '/' },
    { label: 'Restaurants', href: '/restaurants' },
    { label: 'Reservations', href: '/reservations' },
    { label: 'About Us', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ] satisfies NavItem[],
  footerQuickLinks: [
    { label: 'Home', href: '/' },
    { label: 'Restaurants', href: '/restaurants' },
    { label: 'Reservations', href: '/reservations' },
    { label: 'About Us', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ] satisfies NavItem[],
  footerSupportLinks: [
    { label: 'Help Center', href: '/help' },
    { label: 'Contact Support', href: '/contact' },
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms and Conditions', href: '/terms' },
  ] satisfies NavItem[],
  socialLinks: [
    {
      label: 'Facebook',
      href: 'https://facebook.com',
      platform: 'facebook',
    },
    {
      label: 'Instagram',
      href: 'https://instagram.com',
      platform: 'instagram',
    },
    {
      label: 'X (Twitter)',
      href: 'https://x.com',
      platform: 'twitter',
    },
  ] satisfies SocialLink[],
} as const;
