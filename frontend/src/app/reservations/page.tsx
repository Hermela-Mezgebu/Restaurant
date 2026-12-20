'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import api, { ApiError } from '@/lib/api';
import DemoModeBanner from '@/components/common/DemoModeBanner';
import { fetchUserReservations } from '@/lib/restaurantService';
import {
  FiCalendar,
  FiClock,
  FiUsers,
  FiXCircle,
  FiMapPin,
  FiGrid,
  FiHash,
} from 'react-icons/fi';

interface Restaurant {
  id?: number;
  name?: string;
}

interface Table {
  id?: number;
  table_number?: number;
  capacity?: number;
  seating_type?: string;
  status?: string;
}

type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'seated'
  | 'completed'
  | 'cancelled'
  | 'declined';

interface Reservation {
  id: number;
  user_id?: number;
  restaurant_id: number;

  // Backend fields
  reservation_date?: string;
  reservation_time?: string;

  // Frontend fallback fields
  date?: string;
  time?: string;

  party_size: number;

  status: ReservationStatus;

  notes?: string | null;
  special_requests?: string | null;

  restaurant_name?: string;
  restaurant?: Restaurant;

  table_id?: number;
  table?: Table;

  created_at: string;
  updated_at?: string;
  isDemo?: boolean;
}

interface ReservationsResponse {
  success?: boolean;
  message?: string;

  data?:
    | Reservation[]
    | {
        data?: Reservation[];
        current_page?: number;
        total?: number;
      };

  reservations?: Reservation[];
}

const statusStyles: Record<string, string> = {
  pending:
    'bg-warning-soft/10 text-warning border-warning/30',

  confirmed:
    'bg-info/10 text-info border-info/30',

  seated:
    'bg-brand-hover/10 text-success border-success/30',

  completed:
    'bg-surface-muted/10 text-text-secondary border-border/30',

  cancelled:
    'bg-error-soft text-error border-error/30',

  declined:
    'bg-error-soft text-error border-error/30',
};

/**
 * Get the reservation date regardless of whether the
 * backend returns reservation_date or the older date field.
 */
const getReservationDate = (
  reservation: Reservation
): string => {
  return (
    reservation.reservation_date ??
    reservation.date ??
    ''
  );
};

/**
 * Get the reservation time regardless of whether the
 * backend returns reservation_time or the older time field.
 */
const getReservationTime = (
  reservation: Reservation
): string => {
  return (
    reservation.reservation_time ??
    reservation.time ??
    ''
  );
};

/**
 * Get restaurant name from either:
 * restaurant_name
 * or nested restaurant.name
 */
const getRestaurantName = (
  reservation: Reservation
): string => {
  return (
    reservation.restaurant_name ??
    reservation.restaurant?.name ??
    `Restaurant #${reservation.restaurant_id}`
  );
};

/**
 * Get table number from the nested table object first.
 */
const getTableNumber = (
  reservation: Reservation
): number | null => {
  if (
    reservation.table?.table_number !==
      undefined &&
    reservation.table?.table_number !== null
  ) {
    return reservation.table.table_number;
  }

  if (
    reservation.table_id !== undefined &&
    reservation.table_id !== null
  ) {
    return reservation.table_id;
  }

  return null;
};

/**
 * Format YYYY-MM-DD without timezone shifting.
 */
const formatDate = (date?: string): string => {
  if (!date) {
    return 'Date unavailable';
  }

  const parts = date.split('-');

  if (parts.length === 3) {
    const year = Number(parts[0]);
    const month = Number(parts[1]);
    const day = Number(parts[2]);

    if (
      !Number.isNaN(year) &&
      !Number.isNaN(month) &&
      !Number.isNaN(day)
    ) {
      return new Intl.DateTimeFormat(
        'en-US',
        {
          weekday: 'short',
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }
      ).format(
        new Date(
          year,
          month - 1,
          day
        )
      );
    }
  }

  return date;
};

/**
 * Format HH:mm into a user-friendly time.
 */
const formatTime = (time?: string): string => {
  if (!time) {
    return 'Time unavailable';
  }

  const parts = time.split(':');

  if (parts.length >= 2) {
    const hour = Number(parts[0]);
    const minute = Number(parts[1]);

    if (
      !Number.isNaN(hour) &&
      !Number.isNaN(minute)
    ) {
      const date = new Date();

      date.setHours(
        hour,
        minute,
        0,
        0
      );

      return new Intl.DateTimeFormat(
        'en-US',
        {
          hour: 'numeric',
          minute: '2-digit',
        }
      ).format(date);
    }
  }

  return time;
};

/**
 * Convert a reservation's date into a comparable
 * local date/time value.
 *
 * For YYYY-MM-DD dates we deliberately avoid
 * new Date('YYYY-MM-DD') because that can be
 * interpreted as UTC and shift the displayed day.
 */
const getReservationDateTime = (
  reservation: Reservation
): Date | null => {
  const date = getReservationDate(reservation);
  const time = getReservationTime(reservation);

  if (!date) {
    return null;
  }

  const dateParts = date.split('-');

  if (dateParts.length !== 3) {
    return null;
  }

  const year = Number(dateParts[0]);
  const month = Number(dateParts[1]);
  const day = Number(dateParts[2]);

  if (
    Number.isNaN(year) ||
    Number.isNaN(month) ||
    Number.isNaN(day)
  ) {
    return null;
  }

  let hour = 23;
  let minute = 59;

  if (time) {
    const timeParts = time.split(':');

    const parsedHour = Number(
      timeParts[0]
    );

    const parsedMinute = Number(
      timeParts[1] ?? 0
    );

    if (
      !Number.isNaN(parsedHour)
    ) {
      hour = parsedHour;
    }

    if (
      !Number.isNaN(parsedMinute)
    ) {
      minute = parsedMinute;
    }
  }

  return new Date(
    year,
    month - 1,
    day,
    hour,
    minute,
    0,
    0
  );
};

/**
 * Determine whether a reservation is in the past.
 *
 * Cancelled and declined reservations are treated
 * as past/history reservations regardless of their date.
 */
const isPastReservation = (
  reservation: Reservation
): boolean => {
  if (
    reservation.status ===
      'cancelled' ||
    reservation.status ===
      'declined' ||
    reservation.status ===
      'completed'
  ) {
    return true;
  }

  const reservationDateTime =
    getReservationDateTime(
      reservation
    );

  if (!reservationDateTime) {
    return false;
  }

  return (
    reservationDateTime.getTime() <
    Date.now()
  );
};

export default function ReservationsPage() {
  const [reservations, setReservations] =
    useState<Reservation[]>([]);

  const [activeTab, setActiveTab] =
    useState<'upcoming' | 'past'>(
      'upcoming'
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [authRequired, setAuthRequired] =
    useState(false);

  const [isDemoMode, setIsDemoMode] =
    useState(false);

  const [cancellingId, setCancellingId] =
    useState<number | null>(null);

  const loadReservations = useCallback(async () => {
    setLoading(true);
    setError('');
    setAuthRequired(false);

    try {
      const result = await fetchUserReservations();
      setReservations(result.reservations as Reservation[]);
      setIsDemoMode(result.isDemo);
    } catch (err) {
      console.error('Failed to fetch reservations:', err);
      setIsDemoMode(false);

      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        setAuthRequired(true);
        setError('Please sign in to view your personal reservations.');
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to load your reservations.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReservations();
  }, [loadReservations]);

  /**
   * Filter reservations locally for the
   * active Upcoming/Past tab.
   */
  const visibleReservations =
    useMemo(() => {
      const filtered =
        reservations.filter(
          (reservation) => {
            const past =
              isPastReservation(
                reservation
              );

            return activeTab ===
              'past'
              ? past
              : !past;
          }
        );

      /**
       * Newest/future reservations first.
       */
      return filtered.sort(
        (a, b) => {
          const aDate =
            getReservationDateTime(
              a
            )?.getTime() ?? 0;

          const bDate =
            getReservationDateTime(
              b
            )?.getTime() ?? 0;

          if (
            activeTab ===
            'upcoming'
          ) {
            return aDate - bDate;
          }

          return bDate - aDate;
        }
      );
    }, [
      reservations,
      activeTab,
    ]);

  /**
   * Cancel reservation.
   */
  const handleCancel = async (
    id: number
  ) => {
    const confirmed =
      window.confirm(
        'Are you sure you want to cancel this reservation?'
      );

    if (!confirmed) {
      return;
    }

    setCancellingId(id);
    setError('');

    try {
      await api.delete(
        `/reservations/${id}`
      );

      /**
       * The backend marks the reservation
       * as cancelled and then soft-deletes it.
       *
       * Remove it from the current list so
       * the UI immediately reflects the change.
       */
      setReservations(
        (prev) =>
          prev.filter(
            (reservation) =>
              reservation.id !== id
          )
      );
    } catch (err) {
      console.error(
        'Failed to cancel reservation:',
        err
      );

      setError(
        'Failed to cancel the reservation.'
      );
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-page">
      <div className="max-w-5xl mx-auto px-4 py-10">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-text-primary">
            My Reservations
          </h1>

          <p className="text-text-secondary mt-2">
            View and manage your restaurant
            reservations.
          </p>
        </div>

        {isDemoMode && (
          <DemoModeBanner
            message="Demo Mode: Backend server is unreachable. Showing sample demo reservations (not saved to a database)."
            onRetry={loadReservations}
            retrying={loading}
            className="mb-6"
          />
        )}

        {/* Error */}
        {error && (
          <div className="mb-6 flex flex-col gap-3 rounded-xl border border-error bg-error-soft/30 px-4 py-3 text-error sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>
            {authRequired && (
              <Link
                href="/login?redirect=/reservations"
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-hover"
              >
                Sign In
              </Link>
            )}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-8">
          {(
            [
              'upcoming',
              'past',
            ] as const
          ).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() =>
                setActiveTab(tab)
              }
              className={`px-6 py-2.5 rounded-lg font-medium capitalize transition ${
                activeTab === tab
                  ? 'bg-brand text-white shadow-lg shadow-brand/20'
                  : 'bg-surface-muted text-text-secondary hover:text-text-primary hover:bg-surface-subtle'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex justify-center py-24">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-success border-border" />
          </div>
        ) : visibleReservations.length ===
          0 ? (
          /* Empty State */
          <div className="text-center py-20 bg-surface rounded-2xl border border-border">
            <FiCalendar className="mx-auto w-12 h-12 text-text-muted mb-4" />

            <p className="text-text-secondary text-lg font-medium">
              No {activeTab} reservations
            </p>

            <p className="text-text-muted mt-2 max-w-md mx-auto">
              {activeTab ===
              'upcoming'
                ? 'Browse restaurants and make a reservation to get started.'
                : 'Your completed and cancelled reservations will appear here.'}
            </p>
          </div>
        ) : (
          /* Reservation List */
          <div className="space-y-5">
            {visibleReservations.map(
              (reservation) => {
                const reservationDate =
                  getReservationDate(
                    reservation
                  );

                const reservationTime =
                  getReservationTime(
                    reservation
                  );

                const restaurantName =
                  getRestaurantName(
                    reservation
                  );

                const tableNumber =
                  getTableNumber(
                    reservation
                  );

                const status =
                  reservation.status;

                return (
                  <div
                    key={reservation.id}
                    className="bg-surface rounded-2xl border border-border hover:border-border transition overflow-hidden"
                  >
                    {/* Top Section */}
                    <div className="p-6">
                      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
                        {/* Restaurant + Status */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-3 mb-4">
                            <h2 className="text-xl font-semibold text-text-primary truncate">
                              {restaurantName}
                            </h2>

                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                                statusStyles[
                                  status
                                ] ||
                                statusStyles.pending
                              }`}
                            >
                              {status
                                .charAt(
                                  0
                                )
                                .toUpperCase() +
                                status.slice(
                                  1
                                )}
                            </span>

                            {reservation.isDemo && (
                              <span className="rounded-full border border-warning/40 bg-warning-soft px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-warning">
                                Demo Preview
                              </span>
                            )}
                          </div>

                          {/* Reservation Details */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {/* Date */}
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-surface-muted flex items-center justify-center shrink-0">
                                <FiCalendar className="w-5 h-5 text-success" />
                              </div>

                              <div className="min-w-0">
                                <p className="text-xs text-text-muted">
                                  Date
                                </p>

                                <p className="text-sm text-text-primary font-medium">
                                  {formatDate(
                                    reservationDate
                                  )}
                                </p>
                              </div>
                            </div>

                            {/* Time */}
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-surface-muted flex items-center justify-center shrink-0">
                                <FiClock className="w-5 h-5 text-info" />
                              </div>

                              <div className="min-w-0">
                                <p className="text-xs text-text-muted">
                                  Time
                                </p>

                                <p className="text-sm text-text-primary font-medium">
                                  {formatTime(
                                    reservationTime
                                  )}
                                </p>
                              </div>
                            </div>

                            {/* Guests */}
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-surface-muted flex items-center justify-center shrink-0">
                                <FiUsers className="w-5 h-5 text-brand-secondary" />
                              </div>

                              <div className="min-w-0">
                                <p className="text-xs text-text-muted">
                                  Guests
                                </p>

                                <p className="text-sm text-text-primary font-medium">
                                  {
                                    reservation.party_size
                                  }{' '}
                                  {reservation.party_size ===
                                  1
                                    ? 'guest'
                                    : 'guests'}
                                </p>
                              </div>
                            </div>

                            {/* Table */}
                            {tableNumber !==
                              null && (
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-surface-muted flex items-center justify-center shrink-0">
                                  <FiGrid className="w-5 h-5 text-brand-secondary" />
                                </div>

                                <div className="min-w-0">
                                  <p className="text-xs text-text-muted">
                                    Table
                                  </p>

                                  <p className="text-sm text-text-primary font-medium">
                                    Table{' '}
                                    {
                                      tableNumber
                                    }
                                  </p>
                                </div>
                              </div>
                            )}

                            {/* Reservation ID */}
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-surface-muted flex items-center justify-center shrink-0">
                                <FiHash className="w-5 h-5 text-text-secondary" />
                              </div>

                              <div className="min-w-0">
                                <p className="text-xs text-text-muted">
                                  Reservation
                                </p>

                                <p className="text-sm text-text-primary font-medium">
                                  #
                                  {
                                    reservation.id
                                  }
                                </p>
                              </div>
                            </div>

                            {/* Restaurant ID */}
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-surface-muted flex items-center justify-center shrink-0">
                                <FiMapPin className="w-5 h-5 text-brand-secondary" />
                              </div>

                              <div className="min-w-0">
                                <p className="text-xs text-text-muted">
                                  Restaurant
                                </p>

                                <p className="text-sm text-text-primary font-medium">
                                  #
                                  {
                                    reservation.restaurant_id
                                  }
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Cancel Button */}
                        {(
                          status ===
                            'pending' ||
                          status ===
                            'confirmed'
                        ) &&
                          activeTab ===
                            'upcoming' &&
                          (reservation.isDemo ? (
                            <span className="rounded-lg border border-border bg-surface-muted px-3 py-2 text-xs font-medium text-text-muted whitespace-nowrap">
                              Sample Preview Only
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                handleCancel(
                                  reservation.id
                                )
                              }
                              disabled={
                                cancellingId ===
                                reservation.id
                              }
                              className="flex items-center justify-center gap-2 text-error hover:text-error disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium px-4 py-2 rounded-lg border border-error/20 hover:bg-error-soft/20 transition whitespace-nowrap"
                            >
                              <FiXCircle className="w-4 h-4" />

                              {cancellingId ===
                              reservation.id
                                ? 'Cancelling...'
                                : 'Cancel Reservation'}
                            </button>
                          ))}
                      </div>
                    </div>

                    {/* Notes Section */}
                    {(reservation.notes ||
                      reservation.special_requests) && (
                      <div className="border-t border-border px-6 py-4 bg-page/40">
                        {reservation.notes && (
                          <div className="mb-2">
                            <span className="text-xs text-text-muted">
                              Notes
                            </span>

                            <p className="text-sm text-text-secondary mt-1">
                              {
                                reservation.notes
                              }
                            </p>
                          </div>
                        )}

                        {reservation.special_requests && (
                          <div>
                            <span className="text-xs text-text-muted">
                              Special requests
                            </span>

                            <p className="text-sm text-text-secondary mt-1">
                              {
                                reservation.special_requests
                              }
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              }
            )}
          </div>
        )}
      </div>
    </div>
  );
}