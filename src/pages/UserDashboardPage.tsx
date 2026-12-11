import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, CheckCircle2, MapPin, Ticket, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { TableSkeleton } from '../components/Skeleton';
import { StatusBadge } from '../components/StatusBadge';
import { getErrorMessage } from '../services/apiClient';
import { bookingsService } from '../services/bookingsService';
import type { BookingItem } from '../types/api';
import { formatEventDateTime } from '../utils/date';

export default function UserDashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [cancelTarget, setCancelTarget] = useState<BookingItem | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['bookings', 'mine', page],
    queryFn: ({ signal }) => bookingsService.myBookings(page, signal),
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) => bookingsService.cancel(bookingId),
    onSuccess: () => {
      showToast('Booking cancelled', 'success', 'Your seat has been released.');
      setCancelTarget(null);
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
      void queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: (err) => {
      showToast('Unable to cancel booking', 'error', getErrorMessage(err));
    },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Bookings</h1>
          <p className="mt-1 text-sm text-slate-600">
            Welcome back, {user?.name}. Manage your upcoming event seats and booking history.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center justify-center rounded-lg bg-[#673DE6] px-4 py-2 text-sm font-medium text-white hover:bg-[#5730cc]"
        >
          Browse tech events
        </Link>
      </div>

      <div className="mt-6">
        {isLoading ? (
          <TableSkeleton rows={4} />
        ) : isError ? (
          <div className="rounded-xl border border-rose-200 bg-white p-8 text-center">
            <p className="text-sm font-medium text-rose-700">
              {getErrorMessage(error, 'Failed to load bookings')}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-lg bg-[#673DE6] px-4 py-2 text-sm font-medium text-white"
            >
              Retry
            </button>
          </div>
        ) : !data || data.items.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <Ticket className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">No bookings yet</h2>
            <p className="mt-1 text-sm text-slate-600">
              Explore upcoming workshops, hackathons, and developer meetups to reserve your seat.
            </p>
            <Link
              to="/"
              className="mt-4 inline-flex rounded-lg bg-[#673DE6] px-4 py-2 text-sm font-medium text-white hover:bg-[#5730cc]"
            >
              Discover events
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {data.items.map((booking) => {
              const evt = typeof booking.eventId === 'object' ? booking.eventId : null;
              const eventHasStarted = evt ? new Date(evt.startDate) <= new Date() : false;
              const canCancel =
                booking.status === 'confirmed' && !booking.checkedInAt && !eventHasStarted;

              return (
                <div
                  key={booking._id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#673DE6]">
                        {booking.bookingReference}
                      </span>
                      <StatusBadge status={booking.status} />
                      {booking.checkedInAt && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-[#673DE6]">
                          <CheckCircle2 className="h-3 w-3" />
                          Checked in
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 text-base font-semibold text-slate-900">
                      {evt ? (
                        <Link to={`/events/${evt._id}`} className="hover:text-[#673DE6]">
                          {evt.title}
                        </Link>
                      ) : (
                        'Event'
                      )}
                    </h3>

                    {evt && (
                      <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {formatEventDateTime(evt.startDate)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {evt.venue}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {evt && (
                      <Link
                        to={`/events/${evt._id}`}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Event details
                      </Link>
                    )}
                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(booking)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel booking
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {data.meta.totalPages > 1 && (
              <div className="flex items-center justify-between pt-4">
                <span className="text-xs text-slate-600">
                  Page {data.meta.page} of {data.meta.totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= data.meta.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel booking?"
        description={`Are you sure you want to cancel booking ${cancelTarget?.bookingReference}? Your seat will be released immediately.`}
        confirmLabel="Yes, cancel booking"
        variant="danger"
        isLoading={cancelMutation.isPending}
        onCancel={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) cancelMutation.mutate(cancelTarget._id);
        }}
      />
    </div>
  );
}
