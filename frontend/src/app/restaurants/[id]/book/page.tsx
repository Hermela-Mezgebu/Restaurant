'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { apiFetch, isBackendUnavailableError } from '@/lib/api';
import { getToken, getUser } from '@/lib/auth';
import DemoModeBanner from '@/components/common/DemoModeBanner';
import MaterialIcon from '@/components/common/MaterialIcon';
import {
  fetchRestaurantAvailability,
  fetchRestaurantById,
  fetchRestaurantTables,
} from '@/lib/restaurantService';

interface Restaurant {
  id: number;
  name: string;
  location?: string;
  address?: string;
  city?: string;
  cuisine?: string;
  price_range?: string;
  rating?: number;
  photos?: string[];
  images?: string[];
  image?: string;
}

interface RestaurantTable {
  id: number;
  restaurant_id: number;
  table_number: number | string;
  capacity: number;
  seating_type?: string | null;
  status?: string | null;
}

interface AvailabilityTable extends RestaurantTable {
  available?: boolean;
}

interface RestaurantResponse {
  success?: boolean;
  data: Restaurant;
  message?: string;
}

interface TablesResponse {
  success?: boolean;
  data?: RestaurantTable[];
  tables?: RestaurantTable[];
  message?: string;
}

interface AvailabilityResponse {
  success?: boolean;
  data?: {
    available_tables?: AvailabilityTable[];
    tables?: AvailabilityTable[];
    available?: boolean;
    [key: string]: unknown;
  };
  available_tables?: AvailabilityTable[];
  tables?: AvailabilityTable[];
  message?: string;
}

interface ReservationResponse {
  success?: boolean;
  message?: string;
  data?: {
    id: number;
    restaurant_id: number;
    table_id: number;
    party_size: number;
    reservation_date: string;
    reservation_time: string;
    status: string;
  };
}

/* -------------------------------------------------------------------------- */
/* HELPERS                                                                    */
/* -------------------------------------------------------------------------- */

const formatDateForDisplay = (dateString: string) => {
  if (!dateString) {
    return 'Select date';
  }

  const date = new Date(`${dateString}T12:00:00`);

  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
};

const formatTimeForDisplay = (time: string) => {
  if (!time) {
    return 'Select time';
  }

  const [hours, minutes] = time.split(':').map(Number);

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
};

const normalizeTableNumber = (table: RestaurantTable): string => {
  return String(table.table_number).padStart(2, '0');
};

/*
 * IMPORTANT:
 * This function ALWAYS returns a string.
 *
 * Previously:
 *
 * return table.seating_type;
 *
 * could return undefined/null because seating_type is optional.
 */
const getSeatingLabel = (table: RestaurantTable): string => {
  const seating = table.seating_type?.toLowerCase() ?? '';

  if (!seating) {
    return 'Dining';
  }

  if (seating.includes('window')) {
    return 'Window View';
  }

  if (seating.includes('terrace')) {
    return 'Terrace';
  }

  if (seating.includes('garden')) {
    return 'Garden';
  }

  if (seating.includes('booth')) {
    return 'Booth';
  }

  if (seating.includes('mesob')) {
    return 'Mesob';
  }

  if (seating.includes('outdoor')) {
    return 'Outdoor';
  }

  if (seating.includes('bar')) {
    return 'Bar';
  }

  /*
   * The fallback is now guaranteed to be a string.
   */
  return table.seating_type ?? 'Dining';
};

const getTableDescription = (table: RestaurantTable): string => {
  const seating = getSeatingLabel(table);

  switch (seating.toLowerCase()) {
    case 'window view':
      return 'A beautiful window-side placement with a relaxed atmosphere, ideal for conversations and special evenings.';

    case 'terrace':
      return 'An open-air seating area offering a relaxed outdoor dining atmosphere.';

    case 'garden':
      return 'A peaceful garden-side table surrounded by a comfortable outdoor atmosphere.';

    case 'booth':
      return 'A comfortable booth-style setting offering a little more privacy for your dining experience.';

    case 'mesob':
      return 'A warm Ethiopian-inspired seating atmosphere suited to shared meals and memorable occasions.';

    case 'outdoor':
      return 'Enjoy your meal in a relaxed outdoor setting.';

    case 'bar':
      return 'A convenient bar-side seating option for a casual dining experience.';

    default:
      return 'A comfortable dining placement selected especially for your reservation.';
  }
};

const getCapacityLabel = (capacity: number): string => {
  if (capacity <= 2) {
    return '1 - 2 Guests';
  }

  if (capacity <= 4) {
    return `2 - ${capacity} Guests`;
  }

  return `4 - ${capacity} Guests`;
};

/* -------------------------------------------------------------------------- */
/* PAGE                                                                       */
/* -------------------------------------------------------------------------- */

export default function BookTablePage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  const restaurantId = Number(params.id);

  const today = new Date().toISOString().split('T')[0];

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);

  const [tables, setTables] = useState<RestaurantTable[]>([]);

  const [availableTableIds, setAvailableTableIds] = useState<number[]>([]);

  const [loading, setLoading] = useState(true);

  const [availabilityLoading, setAvailabilityLoading] =
    useState(false);

  const [booking, setBooking] = useState(false);

  const [error, setError] = useState('');

  const [bookingError, setBookingError] = useState('');

  const [isDemoMode, setIsDemoMode] = useState(false);

  const [date, setDate] = useState(
    searchParams.get('date') || today
  );

  const [time, setTime] = useState(
    searchParams.get('time') || '19:00'
  );

  const [partySize, setPartySize] = useState(
    Number(searchParams.get('party_size')) || 2
  );

  const [selectedTableId, setSelectedTableId] =
    useState<number | null>(null);

  const [activeZone, setActiveZone] = useState('all');

  const [occasion, setOccasion] = useState('');

  const [specialRequests, setSpecialRequests] =
    useState('');

  /* ---------------------------------------------------------------------- */
  /* LOAD RESTAURANT                                                        */
  /* ---------------------------------------------------------------------- */

  const loadRestaurant = useCallback(async () => {
    if (!restaurantId) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const restaurantResult = await fetchRestaurantById(restaurantId);

      if (!restaurantResult.restaurant) {
        throw new Error('Unable to load restaurant information.');
      }

      const tablesResult = await fetchRestaurantTables(restaurantId, {
        forceDemo: restaurantResult.isDemo,
      });

      setRestaurant(restaurantResult.restaurant as Restaurant);
      setTables(tablesResult.tables as RestaurantTable[]);
      setIsDemoMode(restaurantResult.isDemo || tablesResult.isDemo);
    } catch (err) {
      console.warn('Failed to load restaurant:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load restaurant information.'
      );
    } finally {
      setLoading(false);
    }
  }, [restaurantId]);

  useEffect(() => {
    loadRestaurant();
  }, [loadRestaurant]);

  /* ---------------------------------------------------------------------- */
  /* LOAD AVAILABILITY                                                      */
  /* ---------------------------------------------------------------------- */

  const loadAvailability = useCallback(async () => {
    if (
      !restaurantId ||
      loading ||
      !restaurant ||
      !date ||
      !time ||
      !partySize
    ) {
      return;
    }

    setAvailabilityLoading(true);
    setBookingError('');

    try {
      const availabilityResult = await fetchRestaurantAvailability(
        restaurantId,
        {
          date,
          time,
          party_size: partySize,
          forceDemo: isDemoMode,
        }
      );

      if (availabilityResult.isDemo) {
        setIsDemoMode(true);
      }

      const availableTables = availabilityResult.availableTables;

      const ids = availableTables
        .map((table) => Number(table.id))
        .filter((id) => Number.isFinite(id) && id > 0);

      setAvailableTableIds(ids);

      /*
       * If the selected table is no longer available,
       * remove the selection.
       */
      if (
        selectedTableId !== null &&
        !ids.includes(selectedTableId)
      ) {
        setSelectedTableId(null);
      }
    } catch (err) {
      console.error(
        'Availability error:',
        err
      );

      setAvailableTableIds([]);

      setSelectedTableId(null);

      setBookingError(
        err instanceof Error
          ? err.message
          : 'Unable to check table availability.'
      );
    } finally {
      setAvailabilityLoading(false);
    }
  }, [
    restaurantId,
    loading,
    restaurant,
    isDemoMode,
    date,
    time,
    partySize,
    selectedTableId,
  ]);

  useEffect(() => {
    loadAvailability();
  }, [loadAvailability]);

  /* ---------------------------------------------------------------------- */
  /* FILTER TABLES                                                          */
  /* ---------------------------------------------------------------------- */

  const filteredTables = useMemo(() => {
    if (activeZone === 'all') {
      return tables;
    }

    return tables.filter((table) => {
      const seating =
        table.seating_type?.toLowerCase() ?? '';

      if (activeZone === 'main') {
        return (
          seating === '' ||
          seating.includes('main') ||
          seating.includes('standard') ||
          seating.includes('dining')
        );
      }

      if (activeZone === 'window') {
        return (
          seating.includes('window') ||
          seating.includes('booth')
        );
      }

      if (activeZone === 'terrace') {
        return (
          seating.includes('terrace') ||
          seating.includes('garden') ||
          seating.includes('outdoor')
        );
      }

      if (activeZone === 'mesob') {
        return (
          seating.includes('mesob') ||
          seating.includes('private')
        );
      }

      return seating.includes(activeZone);
    });
  }, [tables, activeZone]);

  /* ---------------------------------------------------------------------- */
  /* SELECTED TABLE                                                         */
  /* ---------------------------------------------------------------------- */

  const selectedTable = useMemo(() => {
    return (
      tables.find(
        (table) =>
          table.id === selectedTableId
      ) || null
    );
  }, [tables, selectedTableId]);

  /* ---------------------------------------------------------------------- */
  /* TABLE STATUS                                                           */
  /* ---------------------------------------------------------------------- */

  const getTableStatus = (
    table: RestaurantTable
  ): 'available' | 'reserved' | 'occupied' => {
    const isAvailable =
      availableTableIds.includes(table.id);

    const rawStatus =
      table.status?.toLowerCase() ?? '';

    /*
     * Backend status takes priority for permanently
     * unavailable/occupied tables.
     */
    if (
      rawStatus === 'occupied' ||
      rawStatus === 'unavailable'
    ) {
      return 'occupied';
    }

    if (rawStatus === 'reserved') {
      /*
       * If availability explicitly says this table is
       * available for the requested date/time, it wins.
       */
      if (isAvailable) {
        return 'available';
      }

      return 'reserved';
    }

    if (isAvailable) {
      return 'available';
    }

    /*
     * The availability endpoint only exposes tables
     * that can be booked for the selected time.
     *
     * Therefore, a table not present in that list is
     * treated as reserved/unavailable for this slot.
     */
    return 'reserved';
  };

  /* ---------------------------------------------------------------------- */
  /* TABLE SELECTABILITY                                                    */
  /* ---------------------------------------------------------------------- */

  const canSelectTable = (
    table: RestaurantTable
  ): boolean => {
    return (
      getTableStatus(table) === 'available' &&
      table.capacity >= partySize
    );
  };

  /* ---------------------------------------------------------------------- */
  /* SELECT TABLE                                                           */
  /* ---------------------------------------------------------------------- */

  const selectTable = (
    table: RestaurantTable
  ) => {
    if (!canSelectTable(table)) {
      return;
    }

    setSelectedTableId(table.id);
    setBookingError('');
  };

  /* ---------------------------------------------------------------------- */
  /* UPDATE URL                                                             */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    if (!restaurantId) {
      return;
    }

    const query = new URLSearchParams();

    query.set('date', date);
    query.set('time', time);
    query.set(
      'party_size',
      String(partySize)
    );

    window.history.replaceState(
      null,
      '',
      `/restaurants/${restaurantId}/book?${query.toString()}`
    );
  }, [
    restaurantId,
    date,
    time,
    partySize,
  ]);

  /* ---------------------------------------------------------------------- */
  /* CREATE RESERVATION                                                     */
  /* ---------------------------------------------------------------------- */

  const continueReservation = async () => {
    setBookingError('');

    if (isDemoMode) {
      setBookingError(
        'Demo Mode: Reservations cannot be saved to the database while the backend server is offline. Please start the Laravel backend and retry.'
      );
      return;
    }

    if (!selectedTable) {
      setBookingError(
        'Please select an available table before continuing.'
      );

      return;
    }

    if (!canSelectTable(selectedTable)) {
      setBookingError(
        'This table is no longer available for your selected time.'
      );

      await loadAvailability();

      return;
    }

    const token = getToken();

    if (!token) {
      const returnUrl =
        `/restaurants/${restaurantId}/book?date=${date}&time=${time}&party_size=${partySize}`;

      router.push(
        `/login?redirect=${encodeURIComponent(
          returnUrl
        )}`
      );

      return;
    }

    const user = getUser();

    if (!user) {
      router.push('/login');
      return;
    }

    setBooking(true);

    try {
      const notes = occasion
        ? `Occasion: ${occasion}`
        : undefined;

      const response =
        await apiFetch<ReservationResponse>(
          '/reservations',
          {
            method: 'POST',

            headers: {
              Authorization: `Bearer ${token}`,
            },

            body: JSON.stringify({
              restaurant_id: restaurantId,

              table_id: selectedTable.id,

              party_size: partySize,

              reservation_date: date,

              reservation_time: time,

              notes,

              special_requests:
                specialRequests || undefined,
            }),
          }
        );

      const reservationId =
        response.data?.id;

      if (reservationId) {
        router.push(
          `/reservations/${reservationId}`
        );
      } else {
        router.push('/reservations');
      }
    } catch (err) {
      console.error(
        'Reservation creation error:',
        err
      );

      setBookingError(
        isBackendUnavailableError(err)
          ? 'Backend server is currently unreachable. Your reservation was not saved.'
          : err instanceof Error
            ? err.message
            : 'Unable to create your reservation.'
      );

      /*
       * Refresh availability because another diner
       * may have booked the table.
       */
      await loadAvailability();
    } finally {
      setBooking(false);
    }
  };

  /* ---------------------------------------------------------------------- */
  /* RESTAURANT LOCATION                                                    */
  /* ---------------------------------------------------------------------- */

  const restaurantLocation =
    restaurant?.location ||
    restaurant?.address ||
    restaurant?.city ||
    'Addis Ababa, Ethiopia';

  /* ---------------------------------------------------------------------- */
  /* LOADING                                                                */
  /* ---------------------------------------------------------------------- */

  if (loading) {
    return (
      <div className="bg-[var(--page-background)] py-12">
        <div className="max-w-7xl mx-auto px-5 lg:px-16 py-12">
          <div className="animate-pulse space-y-8">
            <div className="h-12 bg-border-subtle rounded-xl w-2/3" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 h-[520px] bg-border-subtle rounded-xl" />

              <div className="lg:col-span-4 h-[520px] bg-border-subtle rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------------- */
  /* ERROR                                                                  */
  /* ---------------------------------------------------------------------- */

  if (error || !restaurant) {
    return (
      <div className="bg-[var(--page-background)] py-16">
        <div className="max-w-3xl mx-auto px-5 py-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-[var(--surface-subtle)] flex items-center justify-center mb-5">
            <MaterialIcon name="restaurant" className="h-7 w-7 text-[var(--brand-primary)]" />
          </div>

          <h1 className="font-serif text-3xl font-semibold text-[var(--brand-primary)]">
            Unable to load restaurant
          </h1>

          <p className="mt-3 text-text-muted">
            {error ||
              'The restaurant could not be found.'}
          </p>

          <button
            type="button"
            onClick={() => router.back()}
            className="mt-8 px-6 py-3 rounded-lg bg-[var(--brand-primary)] text-white font-semibold"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------------- */
  /* UI                                                                     */
  /* ---------------------------------------------------------------------- */

  return (
    <div className="bg-[var(--page-background)] text-[var(--text-primary)]">
      {isDemoMode && (
        <div className="max-w-7xl mx-auto px-5 lg:px-16 pt-6">
          <DemoModeBanner
            message={`Demo Mode: Showing sample tables for ${restaurant.name}. Live booking requires the Laravel backend.`}
            onRetry={loadRestaurant}
          />
        </div>
      )}

      {/* ================================================================== */}
      {/* MAIN                                                               */}
      {/* ================================================================== */}

      <div className="w-full pb-16">

        {/* ---------------------------------------------------------------- */}
        {/* RESERVATION SUMMARY BAR                                          */}
        {/* ---------------------------------------------------------------- */}

        <div className="w-full bg-surface border-b border-border shadow-sm py-4 px-5 lg:px-16">

          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">

            <div className="flex items-center gap-3">

              <span className="w-2.5 h-2.5 rounded-full bg-[var(--brand-secondary)]" />

              <span className="font-serif text-xl font-semibold text-text-primary">
                {restaurant.name}
              </span>

              <span className="hidden sm:inline text-sm text-[var(--text-secondary)]">
                {restaurantLocation}
              </span>

            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 bg-[var(--surface-muted)] px-4 py-2 rounded-full">

              {/* DATE */}

              <label className="flex items-center gap-1.5 text-sm font-semibold">

                <MaterialIcon name="calendar_today" className="h-4 w-4 text-[16px] text-[var(--brand-secondary)]" />

                <input
                  type="date"
                  value={date}
                  min={today}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setSelectedTableId(null);
                  }}
                  className="bg-transparent outline-none cursor-pointer"
                />

              </label>

              <span className="text-[var(--border)]">
                •
              </span>

              {/* TIME */}

              <label className="flex items-center gap-1.5 text-sm font-semibold">

                <MaterialIcon name="schedule" className="h-4 w-4 text-[16px] text-[var(--brand-secondary)]" />

                <input
                  type="time"
                  value={time}
                  onChange={(e) => {
                    setTime(e.target.value);
                    setSelectedTableId(null);
                  }}
                  className="bg-transparent outline-none cursor-pointer"
                />

              </label>

              <span className="text-[var(--border)]">
                •
              </span>

              {/* PARTY SIZE */}

              <label className="flex items-center gap-1.5 text-sm font-semibold">

                <MaterialIcon name="group" className="h-4 w-4 text-[16px] text-[var(--brand-secondary)]" />

                <select
                  value={partySize}
                  onChange={(e) => {
                    setPartySize(
                      Number(e.target.value)
                    );

                    setSelectedTableId(null);
                  }}
                  className="bg-transparent outline-none cursor-pointer"
                >
                  {Array.from(
                    { length: 12 },
                    (_, index) => index + 1
                  ).map((number) => (
                    <option
                      key={number}
                      value={number}
                    >
                      {number}{' '}
                      {number === 1
                        ? 'Guest'
                        : 'Guests'}
                    </option>
                  ))}
                </select>

              </label>

            </div>

          </div>

        </div>

        <div className="max-w-7xl mx-auto px-5 lg:px-16 py-8">

          {/* ================================================================ */}
          {/* PROGRESS                                                         */}
          {/* ================================================================ */}

          <div className="mb-10">

            <div className="relative max-w-4xl mx-auto">

              <div className="absolute top-5 left-0 w-full h-[2px] bg-[var(--surface-subtle)]" />

              <div className="relative z-10 flex items-start justify-between">

                {[
                  ['1', 'Table & Seating', true],
                  ['2', 'Guest & Occasion', false],
                  ['3', 'Special Requests', false],
                  ['4', 'Deposit', false],
                  ['5', 'Confirmed', false],
                ].map(
                  ([number, label, active]) => (
                    <div
                      key={String(number)}
                      className="flex flex-col items-center gap-2"
                    >

                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ring-4 ring-[var(--page-background)] ${
                          active
                            ? 'bg-[var(--brand-primary)] text-white shadow-md'
                            : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {number}
                      </div>

                      <span
                        className={`text-xs sm:text-sm font-semibold ${
                          active
                            ? 'text-text-primary'
                            : 'text-[var(--text-secondary)]'
                        } ${
                          number !== '1'
                            ? 'hidden sm:inline'
                            : ''
                        }`}
                      >
                        {label}
                      </span>

                    </div>
                  )
                )}

              </div>

            </div>

          </div>

          {/* ================================================================ */}
          {/* CONTENT GRID                                                     */}
          {/* ================================================================ */}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* ============================================================ */}
            {/* LEFT                                                          */}
            {/* ============================================================ */}

            <div className="lg:col-span-8 flex flex-col gap-6">

              {/* TITLE + LEGEND */}

              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">

                <div>

                  <span className="text-xs text-[var(--brand-secondary)] uppercase tracking-[0.18em] font-semibold block mb-1">
                    Step 01 • Curated Placement
                  </span>

                  <h1 className="font-serif text-3xl text-text-primary font-semibold">
                    Choose Your Seating Atmosphere
                  </h1>

                </div>

                <div className="flex items-center gap-4 bg-[var(--surface-muted)] px-4 py-2 rounded-full">

                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--brand-primary)]" />
                    <span className="text-xs text-[var(--text-secondary)]">
                      Available
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--brand-secondary)]" />
                    <span className="text-xs text-[var(--text-secondary)]">
                      Reserved
                    </span>
                  </div>

                  <div className="hidden sm:flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-subtle)]" />
                    <span className="text-xs text-[var(--text-secondary)]">
                      Occupied
                    </span>
                  </div>

                </div>

              </div>

              {/* ============================================================ */}
              {/* ZONES                                                         */}
              {/* ============================================================ */}

              <div className="flex flex-wrap items-center gap-2 pb-2">

                {[
                  ['all', 'All Atmospheres'],
                  ['window', 'Window View Booths'],
                  ['terrace', 'Terrace & Garden'],
                  ['mesob', 'Private Mesob Lounge'],
                  ['main', 'Main Dining Hall'],
                ].map(
                  ([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() =>
                        setActiveZone(value)
                      }
                      className={`px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                        activeZone === value
                          ? 'bg-[var(--brand-primary)] text-white shadow-sm'
                          : 'bg-[var(--surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {label}
                    </button>
                  )
                )}

              </div>

              {/* ============================================================ */}
              {/* TABLE MAP                                                     */}
              {/* ============================================================ */}

              <div className="relative bg-surface border border-border rounded-xl shadow-md p-6 overflow-hidden min-h-[440px]">

                <div
                  className="absolute inset-0 opacity-[0.035] pointer-events-none"
                  style={{
                    backgroundImage:
                      'radial-gradient(var(--brand-primary) 1px, transparent 1px)',
                    backgroundSize:
                      '24px 24px',
                  }}
                />

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[var(--text-secondary)] relative z-10 pb-4 border-b border-[var(--surface-subtle)]">

                  <div className="flex items-center gap-2">

                    <MaterialIcon name="grid_view" className="h-4 w-4 text-[18px]" />

                    <span className="text-xs tracking-wider uppercase font-semibold">
                      {restaurantLocation}
                    </span>

                  </div>

                  <span className="text-xs italic text-[var(--brand-secondary)]">
                    Live Table Availability
                  </span>

                </div>

                {availabilityLoading && (
                  <div className="absolute inset-0 z-30 bg-surface/80 backdrop-blur-[1px] flex items-center justify-center">

                    <div className="flex items-center gap-3 bg-surface border border-border px-5 py-3 rounded-full shadow-lg">

                      <div className="w-5 h-5 border-2 border-[var(--brand-primary)] border-t-transparent rounded-full animate-spin" />

                      <span className="text-sm font-semibold text-text-primary">
                        Checking availability...
                      </span>

                    </div>

                  </div>
                )}

                {/* TABLES */}

                {filteredTables.length === 0 ? (
                  <div className="min-h-[320px] flex flex-col items-center justify-center text-center">

                    <div className="w-14 h-14 rounded-full bg-[var(--surface-muted)] flex items-center justify-center">

                      <MaterialIcon name="table_restaurant" className="h-4 w-4 text-[var(--brand-primary)] text-2xl" />

                    </div>

                    <h3 className="mt-4 font-serif text-xl font-semibold text-text-primary">
                      No tables found
                    </h3>

                    <p className="mt-2 text-sm text-[var(--text-secondary)]">
                      Try another atmosphere or change
                      your reservation time.
                    </p>

                  </div>
                ) : (
                  <div className="relative z-10 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

                    {filteredTables.map(
                      (table) => {
                        const status =
                          getTableStatus(
                            table
                          );

                        const selected =
                          selectedTableId ===
                          table.id;

                        const selectable =
                          canSelectTable(
                            table
                          );

                        const number =
                          normalizeTableNumber(
                            table
                          );

                        /*
                         * IMPORTANT:
                         * seating is now guaranteed to be a string.
                         */
                        const seating =
                          getSeatingLabel(
                            table
                          );

                        return (
                          <button
                            key={table.id}
                            type="button"
                            disabled={!selectable}
                            onClick={() =>
                              selectTable(
                                table
                              )
                            }
                            className={`group relative text-left rounded-xl p-4 border transition-all duration-300 ${
                              selected
                                ? 'border-[var(--brand-primary)] bg-[var(--surface-muted)] shadow-lg ring-2 ring-[var(--success-soft)]'
                                : selectable
                                ? 'border-[var(--border-subtle)] bg-surface hover:border-[var(--brand-secondary)] hover:shadow-md'
                                : 'border-[var(--surface-subtle)] bg-[var(--surface-muted)] opacity-70 cursor-not-allowed'
                            }`}
                          >

                            <div className="flex items-start justify-between gap-3">

                              <div>

                                <div className="flex items-center gap-2">

                                  <span
                                    className={`w-3 h-3 rounded-full ${
                                      status ===
                                      'available'
                                        ? 'bg-[var(--brand-primary)]'
                                        : status ===
                                          'reserved'
                                        ? 'bg-[var(--brand-secondary)]'
                                        : 'bg-[var(--border-subtle)]'
                                    }`}
                                  />

                                  <span className="font-semibold text-text-primary">
                                    Table {number}
                                  </span>

                                </div>

                                <span className="mt-1 block text-xs text-[var(--text-secondary)]">
                                  {seating}
                                </span>

                              </div>

                              {selected && (
                                <span className="bg-[var(--brand-primary)] text-white text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-full">
                                  Selected
                                </span>
                              )}

                              {!selected &&
                                status ===
                                  'available' && (
                                  <span className="bg-[var(--success-soft)] text-[var(--success)] text-[10px] font-bold px-2 py-1 rounded-full">
                                    Available
                                  </span>
                                )}

                              {status ===
                                'reserved' && (
                                <span className="bg-[var(--brand-secondary)] text-white text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-full">
                                  Reserved
                                </span>
                              )}

                              {status ===
                                'occupied' && (
                                <span className="bg-[var(--border-subtle)] text-[var(--text-secondary)] text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-full">
                                  Occupied
                                </span>
                              )}

                            </div>

                            <div
                              className={`mt-5 h-20 rounded-lg flex flex-col items-center justify-center transition-transform ${
                                selectable
                                  ? 'group-hover:scale-[1.02]'
                                  : ''
                              } ${
                                selected
                                  ? 'bg-[var(--brand-primary)] text-white'
                                  : status ===
                                    'available'
                                  ? 'bg-[var(--surface-subtle)] text-text-primary'
                                  : 'bg-[var(--border-subtle)] text-[var(--text-muted)]'
                              }`}
                            >

                              <MaterialIcon name="table_restaurant" className="h-4 w-4 text-xl" />

                              <span className="text-xs font-semibold mt-1">
                                {table.capacity}{' '}
                                {table.capacity ===
                                1
                                  ? 'Seat'
                                  : 'Seats'}
                              </span>

                            </div>

                            <div className="mt-3 text-xs text-[var(--text-secondary)]">
                              {getCapacityLabel(
                                table.capacity
                              )}
                            </div>

                          </button>
                        );
                      }
                    )}

                  </div>
                )}

                {/* TABLE COUNT */}

                <div className="flex flex-wrap items-center justify-between gap-3 text-[var(--text-secondary)] pt-4 border-t border-[var(--surface-subtle)] text-xs">

                  <span className="flex items-center gap-1">

                    <MaterialIcon name="touch_app" className="h-4 w-4 text-[14px]" />

                    Select an available table

                  </span>

                  <span className="text-text-primary font-semibold">
                    {availableTableIds.length}{' '}
                    available
                  </span>

                </div>

              </div>

              {/* ============================================================ */}
              {/* SELECTED TABLE DETAILS                                       */}
              {/* ============================================================ */}

              {selectedTable && (
                <div className="bg-surface border border-border rounded-xl p-6 shadow-md">

                  <div className="flex flex-col md:flex-row gap-6">

                    <div className="w-full md:w-48 h-32 rounded-lg bg-[var(--surface-muted)] flex items-center justify-center shrink-0">

                      <MaterialIcon name="table_restaurant" className="h-8 w-8 text-text-primary" />

                    </div>

                    <div className="flex flex-col justify-between w-full">

                      <div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">

                          <div className="flex items-center gap-2">

                            <h3 className="font-serif text-2xl text-text-primary font-semibold">
                              Table{' '}
                              {normalizeTableNumber(
                                selectedTable
                              )}{' '}
                              —{' '}
                              {getSeatingLabel(
                                selectedTable
                              )}
                            </h3>

                            <MaterialIcon name="star" className="h-4 w-4 text-[var(--brand-secondary)] text-[20px]" />

                          </div>

                          <span className="px-3 py-1 rounded-full bg-[var(--success-soft)] text-[var(--success)] text-xs font-semibold whitespace-nowrap">
                            {getCapacityLabel(
                              selectedTable.capacity
                            )}
                          </span>

                        </div>

                        <p className="text-sm leading-relaxed text-[var(--text-secondary)] mb-4">
                          {getTableDescription(
                            selectedTable
                          )}
                        </p>

                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[var(--surface-subtle)]">

                        <div>

                          <span className="text-[10px] text-[var(--text-secondary)] uppercase tracking-wider block">
                            Seating Type
                          </span>

                          <span className="text-sm text-[var(--text-primary)] font-semibold">
                            {selectedTable.seating_type ||
                              'Standard Dining'}
                          </span>

                        </div>

                        <div>

                          <span className="text-[10px] text-[var(--text-secondary)] uppercase tracking-wider block">
                            Capacity
                          </span>

                          <span className="text-sm text-[var(--text-primary)] font-semibold">
                            {selectedTable.capacity}{' '}
                            seats
                          </span>

                        </div>

                        <div>

                          <span className="text-[10px] text-[var(--text-secondary)] uppercase tracking-wider block">
                            Availability
                          </span>

                          <span className="text-sm text-[var(--success)] font-semibold">
                            Available
                          </span>

                        </div>

                      </div>

                    </div>

                  </div>

                </div>
              )}

              {/* ============================================================ */}
              {/* GUEST + OCCASION                                             */}
              {/* ============================================================ */}

              <div className="bg-surface border border-border rounded-xl p-6 shadow-md">

                <div className="mb-5">

                  <span className="text-xs text-[var(--brand-secondary)] uppercase tracking-widest font-semibold">
                    Step 02 • Guest & Occasion
                  </span>

                  <h2 className="font-serif text-2xl text-text-primary font-semibold mt-1">
                    Make Your Reservation Personal
                  </h2>

                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  <div>

                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
                      Occasion
                    </label>

                    <select
                      value={occasion}
                      onChange={(e) =>
                        setOccasion(
                          e.target.value
                        )
                      }
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--page-background)] px-4 py-3 text-sm outline-none focus:border-[var(--brand-primary)]"
                    >

                      <option value="">
                        No special occasion
                      </option>

                      <option value="Birthday">
                        Birthday
                      </option>

                      <option value="Anniversary">
                        Anniversary
                      </option>

                      <option value="Date Night">
                        Date Night
                      </option>

                      <option value="Business Dinner">
                        Business Dinner
                      </option>

                      <option value="Celebration">
                        Celebration
                      </option>

                    </select>

                  </div>

                  <div>

                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
                      Special Requests
                    </label>

                    <input
                      type="text"
                      value={specialRequests}
                      onChange={(e) =>
                        setSpecialRequests(
                          e.target.value
                        )
                      }
                      placeholder="Window seat, accessibility, etc."
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--page-background)] px-4 py-3 text-sm outline-none focus:border-[var(--brand-primary)]"
                    />

                  </div>

                </div>

              </div>

            </div>

            {/* ============================================================ */}
            {/* RIGHT SIDEBAR                                                 */}
            {/* ============================================================ */}

            <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-28">

              <div className="bg-surface border border-border rounded-xl p-6 shadow-xl flex flex-col gap-6">

                <div className="pb-4 border-b border-[var(--surface-subtle)]">

                  <span className="text-xs text-[var(--brand-secondary)] uppercase tracking-wider font-semibold">
                    Reservation Overview
                  </span>

                  <h2 className="font-serif text-2xl text-text-primary mt-1 font-semibold">
                    Summary
                  </h2>

                </div>

                <div className="space-y-4">

                  {/* VENUE */}

                  <div className="flex items-start gap-3">

                    <div className="w-8 h-8 rounded-full bg-[var(--surface-subtle)] flex items-center justify-center shrink-0">

                      <MaterialIcon name="restaurant" className="h-4 w-4 text-text-primary" />

                    </div>

                    <div>

                      <span className="text-[10px] text-[var(--text-secondary)] block">
                        Venue
                      </span>

                      <span className="text-sm text-[var(--text-primary)] font-bold">
                        {restaurant.name}
                      </span>

                      <span className="text-sm text-[var(--text-secondary)] block">
                        {restaurantLocation}
                      </span>

                    </div>

                  </div>

                  {/* SCHEDULE */}

                  <div className="flex items-start gap-3">

                    <div className="w-8 h-8 rounded-full bg-[var(--surface-subtle)] flex items-center justify-center shrink-0">

                      <MaterialIcon name="calendar_today" className="h-4 w-4 text-text-primary" />

                    </div>

                    <div>

                      <span className="text-[10px] text-[var(--text-secondary)] block">
                        Schedule & Party
                      </span>

                      <span className="text-sm text-[var(--text-primary)] font-semibold">
                        {formatDateForDisplay(
                          date
                        )}
                      </span>

                      <span className="text-sm text-[var(--text-primary)] font-semibold block">
                        {formatTimeForDisplay(
                          time
                        )}
                      </span>

                      <span className="text-sm text-[var(--text-secondary)] block">
                        Party of {partySize}{' '}
                        {partySize === 1
                          ? 'guest'
                          : 'guests'}
                      </span>

                    </div>

                  </div>

                  {/* SELECTED TABLE */}

                  <div className="flex items-start gap-3">

                    <div className="w-8 h-8 rounded-full bg-[var(--surface-subtle)] flex items-center justify-center shrink-0">

                      <MaterialIcon name="table_restaurant" className="h-4 w-4 text-text-primary" />

                    </div>

                    <div>

                      <span className="text-[10px] text-[var(--text-secondary)] block">
                        Selected Table
                      </span>

                      {selectedTable ? (
                        <>
                          <span className="text-sm text-text-primary font-bold">
                            Table{' '}
                            {normalizeTableNumber(
                              selectedTable
                            )}
                          </span>

                          <span className="text-sm text-[var(--text-secondary)] block">
                            {getSeatingLabel(
                              selectedTable
                            )}{' '}
                            •{' '}
                            {selectedTable.capacity}{' '}
                            seats
                          </span>
                        </>
                      ) : (
                        <span className="text-sm text-[var(--text-secondary)]">
                          Choose a table
                        </span>
                      )}

                    </div>

                  </div>

                </div>

                {/* DEPOSIT */}

                <div className="bg-[var(--surface-muted)] p-4 rounded-lg flex flex-col gap-2">

                  <div className="flex items-center justify-between">

                    <span className="text-sm text-[var(--text-primary)]">
                      Reservation Deposit
                    </span>

                    <span className="text-sm text-text-primary font-bold">
                      500 ETB
                    </span>

                  </div>

                  <div className="flex items-center justify-between text-[var(--text-secondary)] text-xs">

                    <span>
                      Service & Reservation Hold
                    </span>

                    <span>
                      Refundable*
                    </span>

                  </div>

                  <p className="text-[11px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                    * Deposit information shown here
                    follows the reservation design.
                    Final payment handling can be
                    configured by the restaurant.
                  </p>

                </div>

                {/* ERROR */}

                {bookingError && (
                  <div className="rounded-lg border border-error bg-error-soft px-4 py-3 text-sm text-error">
                    {bookingError}
                  </div>
                )}

                {/* CONTINUE */}

                <div className="flex flex-col gap-3 pt-2">

                  <button
                    type="button"
                    onClick={continueReservation}
                    disabled={
                      booking ||
                      !selectedTable ||
                      availabilityLoading
                    }
                    className="w-full py-4 px-6 rounded-lg bg-[var(--brand-primary)] hover:bg-[var(--brand-primary)]/90 disabled:opacity-50 disabled:cursor-not-allowed text-white text-center font-semibold transition-all duration-200 shadow-md flex items-center justify-center gap-2 group"
                  >

                    {booking ? (
                      <>
                        <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />

                        <span>
                          Confirming...
                        </span>
                      </>
                    ) : (
                      <>
                        <span>
                          Continue to Guest & Occasion
                        </span>

                        <MaterialIcon name="arrow_forward" className="h-4 w-4 text-[18px] group-hover:translate-x-1 transition-transform" />
                      </>
                    )}

                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      router.push(
                        `/restaurants/${restaurantId}`
                      )
                    }
                    className="w-full py-2.5 text-center text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--brand-primary)] transition-colors flex items-center justify-center gap-1.5"
                  >

                    <MaterialIcon name="chevron_left" className="h-4 w-4 text-[16px]" />

                    <span>
                      Back to Restaurant Details
                    </span>

                  </button>

                </div>

                {/* SECURITY */}

                <div className="flex items-center justify-center gap-2 text-[var(--text-secondary)]/70 text-xs pt-2">

                  <MaterialIcon name="shield" className="h-4 w-4 text-[14px]" />

                  <span>
                    Live availability checked before booking
                  </span>

                </div>

              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}