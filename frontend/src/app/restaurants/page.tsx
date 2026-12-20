'use client';

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  useSearchParams,
  useRouter,
} from 'next/navigation';

import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import RestaurantCard from '@/components/restaurants/RestaurantCard';
import DemoModeBanner from '@/components/common/DemoModeBanner';
import {
  fetchRestaurants as fetchRestaurantsService,
  type RestaurantRecord,
} from '@/lib/restaurantService';

import {
  FiChevronLeft,
  FiChevronRight,
  FiMapPin,
  FiSearch,
  FiSliders,
  FiX,
} from 'react-icons/fi';

type Restaurant = RestaurantRecord;


// ============================================================
// CONSTANTS
// ============================================================

const CUISINES = [
  'Italian',
  'American',
  'Ethiopian Fusion',
  'Japanese',
  'Mexican',
  'Indian',
  'French',
  'Mediterranean',
];

const PRICE_RANGES = [
  {
    value: '$',
    label: '$',
    description: 'Budget',
  },
  {
    value: '$$',
    label: '$$',
    description: 'Moderate',
  },
  {
    value: '$$$',
    label: '$$$',
    description: 'Premium',
  },
  {
    value: '$$$$',
    label: '$$$$',
    description: 'Luxury',
  },
];


// ============================================================
// SKELETON CARD
// ============================================================

function RestaurantSkeleton() {
  return (
    <div className="overflow-hidden rounded-[24px] border border-border bg-white dark:bg-surface dark:border-border dark:bg-surface">
      <div className="h-64 animate-pulse bg-border-subtle dark:bg-surface-muted" />

      <div className="space-y-4 p-5">
        <div className="h-6 w-3/4 animate-pulse rounded bg-border-subtle dark:bg-surface-muted" />

        <div className="h-4 w-1/2 animate-pulse rounded bg-border-subtle dark:bg-surface-muted" />

        <div className="h-4 w-2/3 animate-pulse rounded bg-border-subtle dark:bg-surface-muted" />

        <div className="h-10 w-full animate-pulse rounded-xl bg-border-subtle dark:bg-surface-muted" />
      </div>
    </div>
  );
}


// ============================================================
// PAGE
// ============================================================

function RestaurantsContent() {
  const searchParams =
    useSearchParams();

  const router = useRouter();


  // ----------------------------------------------------------
  // FILTER STATE
  // ----------------------------------------------------------

  const [
    restaurants,
    setRestaurants,
  ] = useState<Restaurant[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState('');

  const [
    search,
    setSearch,
  ] = useState(
    searchParams.get('search') || ''
  );

  const [
    cuisine,
    setCuisine,
  ] = useState(
    searchParams.get('cuisine') || ''
  );

  const [
    priceRange,
    setPriceRange,
  ] = useState(
    searchParams.get('price_range') || ''
  );

  const [
    location,
    setLocation,
  ] = useState(
    searchParams.get('location') || ''
  );

  const [
    page,
    setPage,
  ] = useState(
    Number(
      searchParams.get('page') || 1
    )
  );

  const [
    totalPages,
    setTotalPages,
  ] = useState(1);

  const [
    totalCount,
    setTotalCount,
  ] = useState(0);

  const [
    showFilters,
    setShowFilters,
  ] = useState(false);

  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoReason, setDemoReason] = useState<'offline' | 'empty' | 'server-error'>('offline');
  const [serverErrorMessage, setServerErrorMessage] = useState('');


  // ==========================================================
  // FETCH RESTAURANTS
  // ==========================================================

const fetchRestaurants = useCallback(async () => {
  setLoading(true);
  setError('');

  try {
    const result = await fetchRestaurantsService({
      search: search.trim() || undefined,
      cuisine: cuisine || undefined,
      price_range: priceRange || undefined,
      location: location.trim() || undefined,
      page,
      per_page: 12,
    });

    setRestaurants(result.restaurants);
    setTotalPages(result.totalPages);
    setTotalCount(result.total);
    setIsDemoMode(result.isDemo);
    if (result.demoReason) {
      setDemoReason(result.demoReason);
    }
    setServerErrorMessage(result.serverErrorMessage || '');
  } catch (err) {
    console.warn('Failed to fetch restaurants:', err);

    setRestaurants([]);
    setTotalPages(1);
    setTotalCount(0);
    setIsDemoMode(false);

    setError(
      err instanceof Error
        ? err.message
        : 'Failed to load restaurants.'
    );
  } finally {
    setLoading(false);
  }
}, [
  search,
  cuisine,
  priceRange,
  location,
  page,
]);


  // ==========================================================
  // LOAD DATA
  // ==========================================================

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);


  // ==========================================================
  // RESET PAGE WHEN FILTERS CHANGE
  // ==========================================================

  useEffect(() => {
    setPage(1);
  }, [
    cuisine,
    priceRange,
  ]);


  // ==========================================================
  // UPDATE URL
  // ==========================================================

  useEffect(() => {
    const params =
      new URLSearchParams();

    if (search.trim()) {
      params.set(
        'search',
        search.trim()
      );
    }

    if (cuisine) {
      params.set(
        'cuisine',
        cuisine
      );
    }

    if (priceRange) {
      params.set(
        'price_range',
        priceRange
      );
    }

    if (location.trim()) {
      params.set(
        'location',
        location.trim()
      );
    }

    if (page > 1) {
      params.set(
        'page',
        String(page)
      );
    }

    const query =
      params.toString();

    router.replace(
      query
        ? `/restaurants?${query}`
        : '/restaurants',
      {
        scroll: false,
      }
    );
  }, [
    search,
    cuisine,
    priceRange,
    location,
    page,
    router,
  ]);


  // ==========================================================
  // CLEAR FILTERS
  // ==========================================================

  const clearFilters = () => {
    setSearch('');
    setCuisine('');
    setPriceRange('');
    setLocation('');
    setPage(1);
  };


  const hasActiveFilters =
    Boolean(
      search ||
      cuisine ||
      priceRange ||
      location
    );


  // ==========================================================
  // PAGINATION
  // ==========================================================

  const paginationPages =
    Array.from(
      {
        length: Math.min(
          totalPages,
          7
        ),
      },
      (_, index) => {
        if (totalPages <= 7) {
          return index + 1;
        }

        if (page <= 4) {
          return index + 1;
        }

        if (
          page >=
          totalPages - 3
        ) {
          return (
            totalPages - 6 + index
          );
        }

        return page - 3 + index;
      }
    );


  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="min-h-screen bg-page text-text-primary transition-colors dark:bg-page dark:text-text-primary">

      {/* =====================================================
          HERO
      ====================================================== */}

      <section className="border-b border-border bg-[var(--page-background)] dark:border-border dark:bg-page">

        <div className="mx-auto max-w-7xl px-4 pb-12 pt-14 sm:px-6 lg:px-8">

          <div className="max-w-3xl">

            <p className="text-xs font-bold uppercase tracking-[0.22em] text-text-muted dark:text-text-muted">
              Discover your next table
            </p>

            <h1 className="mt-4 font-serif text-5xl font-semibold tracking-tight text-text-primary dark:text-text-primary sm:text-6xl">
              Explore restaurants
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-text-muted dark:text-text-muted sm:text-lg">
              Discover restaurants, explore their menus,
              and reserve the perfect table for your next meal.
            </p>

          </div>


          {/* Search */}
          <div className="mt-9 max-w-3xl">

            <div className="relative">

              <FiSearch className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-text-muted dark:text-text-muted" />

              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(
                    event.target.value
                  );
                  setPage(1);
                }}
                placeholder="Search restaurants..."
                className="h-14 w-full rounded-2xl border border-border bg-white dark:bg-surface dark:border-border dark:bg-surface pl-14 pr-5 text-sm text-text-primary dark:text-text-primary shadow-sm outline-none transition placeholder:text-text-muted dark:text-text-muted focus:border-brand-secondary focus:ring-4 focus:ring-brand/20"
              />

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          MAIN
      ====================================================== */}

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

        {isDemoMode && (
          <DemoModeBanner
            reason={demoReason}
            serverErrorMessage={serverErrorMessage}
            onRetry={fetchRestaurants}
            retrying={loading}
            className="mb-8"
          />
        )}

        <div className="lg:grid lg:grid-cols-[250px_1fr] lg:gap-10">


          {/* =================================================
              FILTER SIDEBAR
          ================================================== */}

          <aside
            className={`${
              showFilters
                ? 'block'
                : 'hidden'
            } mb-8 lg:block`}
          >

            <div className="sticky top-28 rounded-2xl border border-border bg-white dark:bg-surface dark:border-border dark:bg-surface p-5">

              <div className="flex items-center justify-between">

                <h2 className="font-serif text-xl font-semibold">
                  Filters
                </h2>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={
                      clearFilters
                    }
                    className="flex items-center gap-1 text-xs font-semibold text-text-muted dark:text-text-muted transition hover:text-text-primary dark:text-text-primary"
                  >
                    <FiX className="h-3.5 w-3.5" />
                    Clear
                  </button>
                )}

              </div>


              {/* Cuisine */}
              <div className="mt-7">

                <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-text-muted dark:text-text-muted">
                  Cuisine
                </label>

                <div className="space-y-1">

                  <button
                    type="button"
                    onClick={() => {
                      setCuisine('');
                      setPage(1);
                    }}
                    className={`w-full rounded-lg px-3 py-2.5 text-left text-sm transition ${
                      !cuisine
                        ? 'bg-brand dark:bg-brand font-semibold text-white'
                        : 'text-text-secondary dark:text-text-muted hover:bg-surface-muted dark:bg-surface-muted'
                    }`}
                  >
                    All cuisines
                  </button>

                  {CUISINES.map(
                    (item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => {
                          setCuisine(
                            item
                          );
                          setPage(1);
                        }}
                        className={`w-full rounded-lg px-3 py-2.5 text-left text-sm transition ${
                          cuisine === item
                            ? 'bg-brand dark:bg-brand font-semibold text-white'
                            : 'text-text-secondary dark:text-text-muted hover:bg-surface-muted dark:bg-surface-muted'
                        }`}
                      >
                        {item}
                      </button>
                    )
                  )}

                </div>

              </div>


              {/* Price */}
              <div className="mt-7">

                <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-text-muted dark:text-text-muted">
                  Price range
                </label>

                <div className="space-y-1">

                  <button
                    type="button"
                    onClick={() => {
                      setPriceRange('');
                      setPage(1);
                    }}
                    className={`w-full rounded-lg px-3 py-2.5 text-left text-sm transition ${
                      !priceRange
                        ? 'bg-brand dark:bg-brand font-semibold text-white'
                        : 'text-text-secondary dark:text-text-muted hover:bg-surface-muted dark:bg-surface-muted'
                    }`}
                  >
                    All prices
                  </button>

                  {PRICE_RANGES.map(
                    (item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => {
                          setPriceRange(
                            item.value
                          );
                          setPage(1);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition ${
                          priceRange ===
                          item.value
                            ? 'bg-brand dark:bg-brand font-semibold text-white'
                            : 'text-text-secondary dark:text-text-muted hover:bg-surface-muted dark:bg-surface-muted'
                        }`}
                      >
                        <span>
                          {item.label}
                        </span>

                        <span
                          className={`text-xs ${
                            priceRange ===
                            item.value
                              ? 'text-text-secondary dark:text-text-secondary'
                              : 'text-text-muted dark:text-text-muted'
                          }`}
                        >
                          {item.description}
                        </span>
                      </button>
                    )
                  )}

                </div>

              </div>


              {/* Location */}
              <div className="mt-7">

                <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-text-muted dark:text-text-muted">
                  Location
                </label>

                <div className="relative">

                  <FiMapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted dark:text-text-muted" />

                  <input
                    type="text"
                    value={location}
                    onChange={(event) => {
                      setLocation(
                        event.target.value
                      );
                      setPage(1);
                    }}
                    placeholder="City, address, or ZIP code"
                    className="h-11 w-full rounded-xl border border-border dark:border-border bg-page dark:bg-page pl-10 pr-3 text-sm outline-none transition focus:border-brand-secondary focus:bg-white dark:focus:bg-surface dark:bg-surface"
                  />

                </div>

              </div>


              {/* Clear */}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={
                    clearFilters
                  }
                  className="mt-7 w-full rounded-xl bg-surface-muted dark:bg-surface-muted py-3 text-sm font-semibold text-text-secondary dark:text-text-secondary transition hover:bg-border-subtle dark:bg-surface-muted"
                >
                  Clear all filters
                </button>
              )}

            </div>

          </aside>


          {/* =================================================
              RESULTS
          ================================================== */}

          <section>

            {/* Mobile filter */}
            <div className="mb-6 flex items-center justify-between lg:hidden">

              <p className="text-sm text-text-muted dark:text-text-muted">
                {loading
                  ? 'Finding restaurants...'
                  : `${totalCount} ${
                      totalCount === 1
                        ? 'restaurant'
                        : 'restaurants'
                    }`}
              </p>

              <button
                type="button"
                onClick={() =>
                  setShowFilters(
                    !showFilters
                  )
                }
                className="flex items-center gap-2 rounded-xl border border-border bg-white dark:bg-surface dark:border-border dark:bg-surface px-4 py-2.5 text-sm font-semibold text-text-secondary dark:text-text-secondary"
              >
                <FiSliders />
                Filters
              </button>

            </div>


            {/* Results header */}
            <div className="mb-7 hidden items-end justify-between lg:flex">

              <div>

                {!loading && (
                  <p className="text-sm text-text-muted dark:text-text-muted">
                    Showing{' '}
                    <span className="font-semibold text-text-primary dark:text-text-primary">
                      {restaurants.length}
                    </span>{' '}
                    of{' '}
                    <span className="font-semibold text-text-primary dark:text-text-primary">
                      {totalCount}
                    </span>{' '}
                    restaurants
                  </p>
                )}

              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={
                    clearFilters
                  }
                  className="flex items-center gap-1.5 text-sm font-semibold text-text-muted dark:text-text-muted transition hover:text-text-primary dark:text-text-primary"
                >
                  <FiX />
                  Clear filters
                </button>
              )}

            </div>


            {/* =================================================
                ERROR
            ================================================== */}

            {error && !loading && (
              <div className="rounded-2xl border border-error bg-error-soft p-8 text-center">

                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error-soft text-error">
                  <FiX className="h-5 w-5" />
                </div>

                <h2 className="mt-4 font-serif text-xl font-semibold text-text-primary dark:text-text-primary">
                  Something went wrong
                </h2>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-text-muted dark:text-text-muted">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={
                    fetchRestaurants
                  }
                  className="mt-5 rounded-xl bg-brand dark:bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-surface-muted"
                >
                  Try again
                </button>

              </div>
            )}


            {/* =================================================
                LOADING
            ================================================== */}

            {loading && (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">

                {Array.from(
                  { length: 6 }
                ).map(
                  (_, index) => (
                    <RestaurantSkeleton
                      key={index}
                    />
                  )
                )}

              </div>
            )}


            {/* =================================================
                EMPTY
            ================================================== */}

            {!loading &&
              !error &&
              restaurants.length ===
                0 && (
                <div className="rounded-3xl border border-border bg-white dark:bg-surface dark:border-border dark:bg-surface px-6 py-20 text-center">

                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-surface-muted dark:bg-surface-muted">
                    <FiSearch className="h-7 w-7 text-text-muted dark:text-text-muted" />
                  </div>

                  <h2 className="mt-5 font-serif text-2xl font-semibold text-text-primary dark:text-text-primary">
                    No restaurants found
                  </h2>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-text-muted dark:text-text-muted">
                    We couldn't find any restaurants matching your current search or filters.
                  </p>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={
                        clearFilters
                      }
                      className="mt-6 rounded-xl bg-brand dark:bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-surface-muted"
                    >
                      Clear filters
                    </button>
                  )}

                </div>
              )}


            {/* =================================================
                RESTAURANT GRID
            ================================================== */}

            {!loading &&
              !error &&
              restaurants.length >
                0 && (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">

                  {restaurants.map(
                    (
                      restaurant
                    ) => (
                      <RestaurantCard
                        key={
                          restaurant.id
                        }
                        restaurant={
                          restaurant
                        }
                      />
                    )
                  )}

                </div>
              )}


            {/* =================================================
                PAGINATION
            ================================================== */}

            {!loading &&
              !error &&
              totalPages > 1 && (
                <div className="mt-12 flex flex-wrap items-center justify-center gap-2">

                  {/* Previous */}
                  <button
                    type="button"
                    disabled={
                      page <= 1
                    }
                    onClick={() =>
                      setPage(
                        (current) =>
                          Math.max(
                            1,
                            current -
                              1
                          )
                      )
                    }
                    className="flex h-10 items-center gap-1 rounded-xl border border-border bg-white dark:bg-surface dark:border-border dark:bg-surface px-4 text-sm font-medium text-text-secondary dark:text-text-secondary transition hover:border-brand-secondary dark:hover:border-brand-secondary disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <FiChevronLeft />
                    <span className="hidden sm:inline">
                      Previous
                    </span>
                  </button>


                  {/* Pages */}
                  {paginationPages.map(
                    (pageNumber) => (
                      <button
                        key={
                          pageNumber
                        }
                        type="button"
                        onClick={() =>
                          setPage(
                            pageNumber
                          )
                        }
                        className={`h-10 w-10 rounded-xl text-sm font-semibold transition ${
                          pageNumber ===
                          page
                            ? 'bg-brand dark:bg-brand text-white'
                            : 'border border-border bg-white dark:bg-surface dark:border-border dark:bg-surface text-text-secondary dark:text-text-muted hover:border-brand-secondary dark:hover:border-brand-secondary hover:text-text-primary dark:text-text-primary'
                        }`}
                      >
                        {
                          pageNumber
                        }
                      </button>
                    )
                  )}


                  {/* Next */}
                  <button
                    type="button"
                    disabled={
                      page >=
                      totalPages
                    }
                    onClick={() =>
                      setPage(
                        (current) =>
                          Math.min(
                            totalPages,
                            current +
                              1
                          )
                      )
                    }
                    className="flex h-10 items-center gap-1 rounded-xl border border-border bg-white dark:bg-surface dark:border-border dark:bg-surface px-4 text-sm font-medium text-text-secondary dark:text-text-secondary transition hover:border-brand-secondary dark:hover:border-brand-secondary disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span className="hidden sm:inline">
                      Next
                    </span>
                    <FiChevronRight />
                  </button>

                </div>
              )}

          </section>

        </div>

      </div>


   

    </div>
  );
}

// ============================================================
// PAGE WRAPPER
// ============================================================

export default function RestaurantsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-page text-text-muted dark:bg-page dark:text-text-muted flex items-center justify-center">
          Loading restaurants...
        </div>
      }
    >
      <RestaurantsContent />
    </Suspense>
  );
}
