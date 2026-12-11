import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, QrCode, UserCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useToast } from '../hooks/useToast';
import { TableSkeleton } from '../components/Skeleton';
import { StatusBadge } from '../components/StatusBadge';
import { getErrorMessage } from '../services/apiClient';
import { attendanceService } from '../services/attendanceService';
import { formatEventDateTime } from '../utils/date';

export default function OrganizerAttendeesPage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [referenceInput, setReferenceInput] = useState('');

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['attendance', id],
    queryFn: ({ signal }) => attendanceService.getAttendees(id!, signal),
    enabled: Boolean(id),
  });

  const checkInMutation = useMutation({
    mutationFn: (payload: { bookingId?: string; bookingReference?: string }) =>
      attendanceService.checkIn(id!, payload),
    onSuccess: (booking) => {
      showToast('Checked in', 'success', `Reference ${booking.bookingReference} marked present.`);
      setReferenceInput('');
      void queryClient.invalidateQueries({ queryKey: ['attendance', id] });
    },
    onError: (err) => {
      showToast('Check-in failed', 'error', getErrorMessage(err));
    },
  });

  const handleReferenceSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!referenceInput.trim()) return;
    checkInMutation.mutate({ bookingReference: referenceInput.trim().toUpperCase() });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/organizer"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to organizer dashboard
      </Link>

      {isLoading ? (
        <div className="mt-6">
          <TableSkeleton rows={5} />
        </div>
      ) : isError || !data ? (
        <div className="mt-6 rounded-xl border border-rose-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-rose-700">{getErrorMessage(error)}</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 rounded-lg bg-[#673DE6] px-4 py-2 text-sm font-medium text-white"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <div className="mt-5 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {data.event.title}
              </h1>
              <p className="mt-1 text-xs text-slate-600">
                Attendee Roster &amp; Check-In &middot; {formatEventDateTime(data.event.startDate)}
              </p>
            </div>
            <StatusBadge status={data.event.status} />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Confirmed Registrations</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{data.stats.confirmedCount}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Checked In</p>
              <p className="mt-1 text-2xl font-bold text-[#673DE6]">{data.stats.checkedInCount}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Remaining Seats</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{data.stats.remainingSeats}</p>
            </div>
          </div>

          <form
            onSubmit={handleReferenceSubmit}
            className="mt-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <QrCode className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={referenceInput}
                onChange={(e) => setReferenceInput(e.target.value)}
                placeholder="Enter booking reference (e.g., VELO-1001ABCD)"
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 font-mono text-sm uppercase focus:border-[#673DE6] focus:outline-none focus:ring-2 focus:ring-[#673DE6]/20"
              />
            </div>
            <button
              type="submit"
              disabled={checkInMutation.isPending || !referenceInput.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#673DE6] px-4 py-2 text-sm font-medium text-white hover:bg-[#5730cc] disabled:opacity-50"
            >
              <UserCheck className="h-4 w-4" />
              Check in by reference
            </button>
          </form>

          <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
            {data.attendees.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-600">
                No attendees registered for this event yet.
              </p>
            ) : (
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Attendee</th>
                    <th className="px-4 py-3">Reference</th>
                    <th className="px-4 py-3">Booking Status</th>
                    <th className="px-4 py-3">Check-In</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.attendees.map((booking) => {
                    const attendee = typeof booking.userId === 'object' ? booking.userId : null;
                    return (
                      <tr key={booking._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-slate-900">
                            {attendee?.name ?? 'Attendee'}
                          </p>
                          <p className="text-xs text-slate-500">{attendee?.email}</p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-slate-800">
                          {booking.bookingReference}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <StatusBadge status={booking.status} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                          {booking.checkedInAt ? (
                            <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {formatEventDateTime(booking.checkedInAt)}
                            </span>
                          ) : (
                            <span className="text-slate-400">Not checked in</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          {booking.status === 'confirmed' && !booking.checkedInAt ? (
                            <button
                              type="button"
                              disabled={checkInMutation.isPending}
                              onClick={() => checkInMutation.mutate({ bookingId: booking._id })}
                              className="inline-flex items-center gap-1 rounded-md bg-[#673DE6] px-3 py-1 text-xs font-medium text-white hover:bg-[#5730cc] disabled:opacity-50"
                            >
                              <UserCheck className="h-3.5 w-3.5" />
                              Check in
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
