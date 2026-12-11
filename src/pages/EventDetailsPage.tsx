import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Ticket,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { SkeletonBox } from '../components/Skeleton';
import { StatusBadge } from '../components/StatusBadge';
import { getErrorMessage } from '../services/apiClient';
import { bookingsService } from '../services/bookingsService';
import { eventsService } from '../services/eventsService';
import type { BookingItem } from '../types/api';
import { formatEventDateTime } from '../utils/date';

export default function EventDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => crypto.randomUUID());
  const [confirmedBooking, setConfirmedBooking] = useState<BookingItem | null>(null);

  const { data: event, isLoading, isError, error } = useQuery({
    queryKey: ['events', 'detail', id],
    queryFn: ({ signal }) => eventsService.getById(id!, signal),
    enabled: Boolean(id),
  });

  const bookMutation = useMutation({
    mutationFn: () => bookingsService.create(id!, idempotencyKey),
    onSuccess: (booking) => {
      setConfirmedBooking(booking);
      setIdempotencyKey(crypto.randomUUID());
      showToast('Seat booked', 'success', `Reference: ${booking.bookingReference}`);
      void queryClient.invalidateQueries({ queryKey: ['events'] });
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
    onError: (err) => {
      showToast('Booking failed', 'error', getErrorMessage(err));
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <SkeletonBox className="h-5 w-32" />
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
          <SkeletonBox className="h-6 w-28 rounded-full" />
          <SkeletonBox className="mt-4 h-8 w-3/4" />
          <SkeletonBox className="mt-4 h-24 w-full" />
        </div>
      </div>
    );
  }

  if (isError || !event) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center sm:px-6 lg:px-8">
        <div className="rounded-xl border border-slate-200 bg-white p-8">
          <h1 className="text-lg font-semibold text-slate-900">Event not available</h1>
          <p className="mt-1 text-sm text-slate-600">
            {getErrorMessage(error, 'This event could not be found.')}
          </p>
          <Link
            to="/"
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#673DE6] px-4 py-2 text-sm font-medium text-white hover:bg-[#5730cc]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to events
          </Link>
        </div>
      </div>
    );
  }

  const organizerName =
    typeof event.organizerId === 'object' ? event.organizerId.name : 'Event Organizer';
  const bookedSeats = event.capacity - event.availableSeats;
  const fillPercent = Math.min(100, Math.round((bookedSeats / event.capacity) * 100));
  const deadlinePassed = new Date(event.registrationDeadline) <= new Date();
  const isSoldOut = event.availableSeats <= 0;
  const canBook = event.status === 'published' && !deadlinePassed && !isSoldOut;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all events
      </Link>

      {confirmedBooking && (
        <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="text-sm font-semibold text-emerald-900">
                Your seat is confirmed!
              </p>
              <p className="mt-0.5 text-xs text-emerald-800">
                Booking reference:{' '}
                <span className="font-mono font-semibold">
                  {confirmedBooking.bookingReference}
                </span>
              </p>
            </div>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-800"
          >
            View my bookings
          </Link>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Event Info */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-[#673DE6]">
              {event.category}
            </span>
            <StatusBadge status={event.status} />
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">{event.title}</h1>

          <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <UserIcon className="h-4 w-4 text-slate-400" />
              Hosted by <strong className="font-medium text-slate-900">{organizerName}</strong>
            </span>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              About this event
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {event.description}
            </p>
          </div>
        </div>

        {/* Booking Sidebar */}
        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">Event Details &amp; Booking</h2>

          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <p className="font-medium text-slate-900">Start</p>
                <p className="text-xs">{formatEventDateTime(event.startDate)}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <p className="font-medium text-slate-900">End</p>
                <p className="text-xs">{formatEventDateTime(event.endDate)}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <p className="font-medium text-slate-900">Venue</p>
                <p className="text-xs">{event.venue}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div className="w-full">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-900">Seat Availability</span>
                  <span>
                    {event.availableSeats} / {event.capacity} left
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#673DE6]"
                    style={{ width: `${fillPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-500">
            Registration closes: {formatEventDateTime(event.registrationDeadline)}
          </div>

          <div className="mt-5">
            {!isAuthenticated ? (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#673DE6] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#5730cc]"
              >
                <Ticket className="h-4 w-4" />
                Sign in to book a seat
              </button>
            ) : (
              <button
                type="button"
                disabled={!canBook || bookMutation.isPending}
                onClick={() => bookMutation.mutate()}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#673DE6] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#5730cc] disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <Ticket className="h-4 w-4" />
                {bookMutation.isPending
                  ? 'Confirming booking...'
                  : isSoldOut
                    ? 'Sold Out'
                    : deadlinePassed
                      ? 'Registration Closed'
                      : event.status !== 'published'
                        ? 'Not Open for Booking'
                        : 'Reserve My Seat'}
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
