import { siteConfig } from '@/config/site';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses: Record<NonNullable<LogoProps['size']>, string> = {
  sm: 'h-8 w-8',
  md: 'h-9 w-9',
  lg: 'h-11 w-11',
};

export default function Logo({ size = 'md', className = '' }: LogoProps) {
  return (
    <img
      src={siteConfig.logoPath}
      alt={`${siteConfig.name} logo`}
      className={`${sizeClasses[size]} shrink-0 rounded-xl object-contain shadow-sm ${className}`}
    />
  );
}
