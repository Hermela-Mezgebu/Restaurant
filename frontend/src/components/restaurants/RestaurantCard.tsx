import Link from 'next/link';
import { FiArrowRight, FiMapPin, FiStar } from 'react-icons/fi';

export interface RestaurantCardData {
  id: number;
  name: string;
  description?: string | null;
  cuisine?: string | null;
  cuisine_type?: string | null;
  price_range?: string | number | null;
  rating?: number | string | null;
  reviews_count?: number | null;
  location?: string | null;
  address?: string | null;
  city?: string | null;
  image?: string | null;
  images?: string[] | null;
  photos?: string[] | string | null;
  opening_time?: string | null;
  closing_time?: string | null;
  approved?: boolean | string;
  isDemo?: boolean;
}

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80';

export function resolveRestaurantImage(restaurant: RestaurantCardData): string {
  if (restaurant.image) {
    return restaurant.image;
  }

  if (Array.isArray(restaurant.photos) && restaurant.photos.length > 0) {
    return restaurant.photos[0];
  }

  if (typeof restaurant.photos === 'string' && restaurant.photos.trim()) {
    try {
      const parsed = JSON.parse(restaurant.photos);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed[0];
      }
    } catch {
      return restaurant.photos;
    }
  }

  if (Array.isArray(restaurant.images) && restaurant.images.length > 0) {
    return restaurant.images[0];
  }

  return FALLBACK_IMAGE;
}

export function formatPriceRange(value?: string | number | null): string {
  if (value === null || value === undefined || value === '') {
    return '';
  }

  if (typeof value === 'number') {
    return '$'.repeat(Math.max(1, Math.min(4, value)));
  }

  const numeric = Number(value);
  if (!Number.isNaN(numeric) && numeric >= 1 && numeric <= 4) {
    return '$'.repeat(numeric);
  }

  return String(value);
}

export default function RestaurantCard({
  restaurant,
}: {
  restaurant: RestaurantCardData;
}) {
  const image = resolveRestaurantImage(restaurant);
  const rating = Number(restaurant.rating ?? 0);
  const reviews = Number(restaurant.reviews_count ?? 0);
  const cuisineLabel = restaurant.cuisine_type || restaurant.cuisine;
  const priceLabel = formatPriceRange(restaurant.price_range);
  const locationLabel =
    restaurant.location ||
    [restaurant.address, restaurant.city].filter(Boolean).join(', ') ||
    'Location available on booking';

  return (
    <article className="group flex flex-col overflow-hidden rounded-[24px] border border-border bg-surface transition duration-300 hover:-translate-y-1 hover:border-brand-secondary hover:shadow-xl hover:shadow-border/40 dark:hover:shadow-black/30">
      {/* Image */}
      <Link href={`/restaurants/${restaurant.id}`} className="block">
        <div className="relative h-60 overflow-hidden bg-surface-muted">
          <img
            src={image}
            alt={restaurant.name}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/55 to-transparent" />

          {priceLabel && (
            <div className="absolute right-4 top-4 rounded-full bg-surface/95 px-3.5 py-1.5 text-xs font-bold text-text-primary shadow-sm backdrop-blur">
              {priceLabel}
            </div>
          )}

          <div className="absolute bottom-4 left-4 flex items-center gap-2">
            {restaurant.approved !== false && (
              <span className="rounded-full bg-surface/95 px-3 py-1 text-[11px] font-bold text-text-primary backdrop-blur">
                Verified
              </span>
            )}
            {restaurant.isDemo && (
              <span className="rounded-full bg-warning-soft/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-warning backdrop-blur">
                Demo
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <Link href={`/restaurants/${restaurant.id}`} className="min-w-0 flex-1">
              <h2 className="truncate font-serif text-[22px] font-semibold text-text-primary transition group-hover:text-brand-secondary">
                {restaurant.name}
              </h2>
            </Link>

            <span className="flex shrink-0 items-center gap-1 pt-1 text-sm font-semibold text-text-primary">
              <FiStar className="h-4 w-4 fill-current text-brand-accent-strong" />
              {!Number.isNaN(rating) && rating > 0 ? rating.toFixed(1) : 'New'}
            </span>
          </div>

          <div className="mt-2 flex items-center gap-2 text-sm text-text-muted">
            {cuisineLabel && <span className="truncate">{cuisineLabel}</span>}
            {cuisineLabel && reviews > 0 && <span>•</span>}
            {reviews > 0 && (
              <span className="text-xs">
                {reviews} {reviews === 1 ? 'review' : 'reviews'}
              </span>
            )}
          </div>

          {restaurant.description && (
            <p className="mt-3 line-clamp-2 text-sm leading-6 text-text-secondary">
              {restaurant.description}
            </p>
          )}

          <div className="mt-4 flex items-center gap-2 text-sm text-text-muted">
            <FiMapPin className="h-4 w-4 shrink-0" />
            <span className="truncate">{locationLabel}</span>
          </div>
        </div>

        <Link
          href={`/restaurants/${restaurant.id}`}
          className="mt-5 flex h-11 items-center justify-center gap-2 rounded-xl border border-border text-sm font-semibold text-text-primary transition hover:border-brand-secondary hover:bg-brand hover:text-white"
        >
          View restaurant
          <FiArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
