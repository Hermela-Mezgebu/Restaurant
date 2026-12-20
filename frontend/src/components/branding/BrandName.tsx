import { siteConfig } from '@/config/site';

interface BrandNameProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  inverted?: boolean;
}

const sizeClasses: Record<NonNullable<BrandNameProps['size']>, string> = {
  sm: 'text-lg',
  md: 'text-xl sm:text-2xl',
  lg: 'text-2xl sm:text-3xl',
};

export default function BrandName({
  size = 'md',
  className = '',
  inverted = false,
}: BrandNameProps) {
  return (
    <span
      className={`font-serif font-bold tracking-tight ${sizeClasses[size]} ${
        inverted ? 'text-white' : 'text-text-primary'
      } ${className}`}
    >
      {siteConfig.name.slice(0, 4)}
      <span className={inverted ? 'text-brand-accent' : 'text-brand-secondary'}>
        {siteConfig.name.slice(4)}
      </span>
    </span>
  );
}
