'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import TableMap from '@/components/TableMap';
import { getUser } from '@/lib/auth';
import {
  FiCalendar,
  FiUsers,
  FiCheckCircle,
  FiXCircle,
} from 'react-icons/fi';

interface Reservation {
  id: number;
  customer_name: string;
  date: string;
  time: string;
  party_size: number;
  status: string;
  notes?: string;
  table_number?: string;
}

interface ReservationsResponse {
  data?: Reservation[];
  reservations?: Reservation[];
}

interface StaffUser {
  id: number;
  restaurant_id?: number | null;
}

const statusColors: Record<string, string> = {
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
};

export default function DashboardPage() {
  const [dateFilter, setDateFilter] =
    useState<'today' | 'week' | 'month'>('today');

  const [reservations, setReservations] =
    useState<Reservation[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const user = getUser() as StaffUser | null;
  const restaurantId = user?.restaurant_id ?? null;

  const getParams = () => {
    const today = new Date();

    const yyyy = today.getFullYear();
    const mm = String(
      today.getMonth() + 1
    ).padStart(2, '0');
    const dd = String(today.getDate()).padStart(
      2,
      '0'
    );

    const todayStr = `${yyyy}-${mm}-${dd}`;

    if (dateFilter === 'today') {
      return {
        date: todayStr,
      };
    }

    if (dateFilter === 'week') {
      const weekLater = new Date(today);

      weekLater.setDate(
        weekLater.getDate() + 7
      );

      const wlMm = String(
        weekLater.getMonth() + 1
      ).padStart(2, '0');

      const wlDd = String(
        weekLater.getDate()
      ).padStart(2, '0');

      return {
        date_from: todayStr,
        date_to: `${weekLater.getFullYear()}-${wlMm}-${wlDd}`,
      };
    }

    const monthLater = new Date(today);

    monthLater.setMonth(
      monthLater.getMonth() + 1
    );

    const mlMm = String(
      monthLater.getMonth() + 1
    ).padStart(2, '0');

    const mlDd = String(
      monthLater.getDate()
    ).padStart(2, '0');

    return {
      date_from: todayStr,
      date_to: `${monthLater.getFullYear()}-${mlMm}-${mlDd}`,
    };
  };

  useEffect(() => {
    const fetchReservations = async () => {
      if (!restaurantId) {
        setError(
          'Your account is not assigned to a restaurant.'
        );
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        const response =
          await api.get<ReservationsResponse>(
            `/restaurants/${restaurantId}/reservations`,
            {
              params: getParams(),
            }
          );

        const data = response.data;

        setReservations(
          data.data ??
            data.reservations ??
            []
        );
      } catch (err) {
        console.error(
          'Failed to fetch reservations:',
          err
        );

        setError(
          'Failed to load restaurant reservations.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReservations();
  }, [dateFilter, restaurantId]);

  const handleStatusUpdate = async (
    id: number,
    status: string
  ) => {
    try {
      await api.put(
        `/reservations/${id}/status`,
        {
          status,
        }
      );

      setReservations((prev) =>
        prev.map((reservation) =>
          reservation.id === id
            ? {
                ...reservation,
                status,
              }
            : reservation
        )
      );
    } catch (err) {
      console.error(
        'Failed to update reservation status:',
        err
      );
    }
  };

  const pendingCount = reservations.filter(
    (reservation) =>
      reservation.status === 'pending'
  ).length;

  const confirmedCount = reservations.filter(
    (reservation) =>
      reservation.status === 'confirmed'
  ).length;

  const seatedCount = reservations.filter(
    (reservation) =>
      reservation.status === 'seated'
  ).length;

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Dashboard
          </h1>

          {restaurantId && (
            <p className="text-text-muted text-sm mt-1">
              Restaurant #{restaurantId}
            </p>
          )}
        </div>

        <div className="flex gap-2 mt-4 sm:mt-0">
          {(
            ['today', 'week', 'month'] as const
          ).map((filter) => (
            <button
              key={filter}
              onClick={() =>
                setDateFilter(filter)
              }
              className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition ${
                dateFilter === filter
                  ? 'bg-brand text-white'
                  : 'bg-surface-muted text-text-secondary hover:text-text-primary hover:bg-surface-subtle'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-6 bg-error-soft/30 border border-error text-error px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-warning/10 border border-warning/20 rounded-xl p-4">
          <p className="text-warning text-sm font-medium">
            Pending
          </p>

          <p className="text-2xl font-bold text-text-primary mt-1">
            {pendingCount}
          </p>
        </div>

        <div className="bg-brand/10 border border-info/20 rounded-xl p-4">
          <p className="text-info text-sm font-medium">
            Confirmed
          </p>

          <p className="text-2xl font-bold text-text-primary mt-1">
            {confirmedCount}
          </p>
        </div>

        <div className="bg-brand/10 border border-brand/20 rounded-xl p-4">
          <p className="text-success text-sm font-medium">
            Seated
          </p>

          <p className="text-2xl font-bold text-text-primary mt-1">
            {seatedCount}
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div id="reservations">
          <h2 className="text-xl font-semibold text-text-primary mb-4">
            Reservations
          </h2>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-success" />
            </div>
          ) : reservations.length === 0 ? (
            <div className="text-center py-12 bg-surface rounded-xl border border-border">
              <p className="text-text-secondary">
                No reservations for this period
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {reservations.map(
                (reservation) => (
                  <div
                    key={reservation.id}
                    className="bg-surface rounded-xl p-4 border border-border hover:border-border transition"
                  >
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="min-w-0">
                        <h3 className="text-text-primary font-medium truncate">
                          {reservation.customer_name ||
                            'Guest'}
                        </h3>

                        <p className="text-text-secondary text-sm mt-0.5">
                          <span className="inline-flex items-center gap-1">
                            <FiCalendar className="w-3.5 h-3.5" />
                            {reservation.date
                              ? new Date(
                                  reservation.date
                                ).toLocaleDateString(
                                  'en-US',
                                  {
                                    month: 'short',
                                    day: 'numeric',
                                  }
                                )
                              : ''}
                            {reservation.time
                              ? ` · ${reservation.time}`
                              : ''}
                          </span>

                          <span className="mx-2">
                            &middot;
                          </span>

                          <span className="inline-flex items-center gap-1">
                            <FiUsers className="w-3.5 h-3.5" />
                            {
                              reservation.party_size
                            }{' '}
                            {reservation.party_size ===
                            1
                              ? 'guest'
                              : 'guests'}
                          </span>

                          {reservation.table_number && (
                            <>
                              <span className="mx-2">
                                &middot;
                              </span>

                              <span>
                                Table{' '}
                                {
                                  reservation.table_number
                                }
                              </span>
                            </>
                          )}
                        </p>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${
                          statusColors[
                            reservation.status
                          ] ||
                          statusColors.pending
                        }`}
                      >
                        {reservation.status
                          ? reservation.status
                              .charAt(0)
                              .toUpperCase() +
                            reservation.status.slice(
                              1
                            )
                          : 'Pending'}
                      </span>
                    </div>

                    {reservation.notes && (
                      <p className="text-text-muted text-xs mb-3 bg-surface-muted/50 rounded px-2 py-1">
                        Note:{' '}
                        {reservation.notes}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-border">
                      {reservation.status ===
                        'pending' && (
                        <>
                          <button
                            onClick={() =>
                              handleStatusUpdate(
                                reservation.id,
                                'confirmed'
                              )
                            }
                            className="inline-flex items-center gap-1 bg-brand hover:bg-brand-hover text-white text-xs px-3 py-1.5 rounded-lg transition"
                          >
                            <FiCheckCircle className="w-3.5 h-3.5" />
                            Confirm
                          </button>

                          <button
                            onClick={() =>
                              handleStatusUpdate(
                                reservation.id,
                                'cancelled'
                              )
                            }
                            className="inline-flex items-center gap-1 bg-error hover:bg-error text-white text-xs px-3 py-1.5 rounded-lg transition"
                          >
                            <FiXCircle className="w-3.5 h-3.5" />
                            Decline
                          </button>
                        </>
                      )}

                      {reservation.status ===
                        'confirmed' && (
                        <button
                          onClick={() =>
                            handleStatusUpdate(
                              reservation.id,
                              'seated'
                            )
                          }
                          className="inline-flex items-center gap-1 bg-brand hover:bg-brand-hover text-white text-xs px-3 py-1.5 rounded-lg transition"
                        >
                          <FiCheckCircle className="w-3.5 h-3.5" />
                          Check In
                        </button>
                      )}

                      {reservation.status ===
                        'seated' && (
                        <button
                          onClick={() =>
                            handleStatusUpdate(
                              reservation.id,
                              'completed'
                            )
                          }
                          className="inline-flex items-center gap-1 bg-surface-subtle hover:bg-border-subtle text-text-primary text-xs px-3 py-1.5 rounded-lg transition"
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </div>

        <div id="tables">
          <h2 className="text-xl font-semibold text-text-primary mb-4">
            Table Layout
          </h2>

          <div className="bg-surface rounded-xl p-4 border border-border">
            {restaurantId ? (
              <TableMap
                restaurantId={restaurantId}
              />
            ) : (
              <div className="text-center py-12 text-text-muted">
                No restaurant assigned
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}