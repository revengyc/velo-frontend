import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarPlus, Edit3, Eye, EyeOff, Users, XOctagon } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../hooks/useToast';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { TableSkeleton } from '../components/Skeleton';
import { StatusBadge } from '../components/StatusBadge';
import { getErrorMessage } from '../services/apiClient';
import { eventsService } from '../services/eventsService';
import type { EventItem } from '../types/api';
import { formatEventDateTime } from '../utils/date';

export default function OrganizerDashboardPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [cancelTarget, setCancelTarget] = useState<EventItem | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['organizer', 'events'],
    queryFn: ({ signal }) => eventsService.listOrganizerMine(1, signal),
  });

  const publishMutation = useMutation({
    mutationFn: (id: string) => eventsService.publish(id),
    onSuccess: () => {
      showToast('Event published', 'success');
      void queryClient.invalidateQueries({ queryKey: ['organizer', 'events'] });
      void queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: (err) => showToast('Action failed', 'error', getErrorMessage(err)),
  });

  const unpublishMutation = useMutation({
    mutationFn: (id: string) => eventsService.unpublish(id),
    onSuccess: () => {
      showToast('Event moved to draft', 'info');
      void queryClient.invalidateQueries({ queryKey: ['organizer', 'events'] });
      void queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: (err) => showToast('Action failed', 'error', getErrorMessage(err)),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => eventsService.cancel(id),
    onSuccess: () => {
      showToast('Event cancelled', 'info');
      setCancelTarget(null);
      void queryClient.invalidateQueries({ queryKey: ['organizer', 'events'] });
      void queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: (err) => showToast('Action failed', 'error', getErrorMessage(err)),
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Organizer Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Create tech events, manage registrations, and check in attendees.
          </p>
        </div>
        <Link
          to="/organizer/events/new"
          className="inline-flex items-center gap-2 rounded-lg bg-[#673DE6] px-4 py-2 text-sm font-medium text-white hover:bg-[#5730cc]"
        >
          <CalendarPlus className="h-4 w-4" />
          Create event
        </Link>
      </div>

      <div className="mt-6">
        {isLoading ? (
          <TableSkeleton rows={5} />
        ) : isError ? (
          <div className="rounded-xl border border-rose-200 bg-white p-8 text-center">
            <p className="text-sm font-medium text-rose-700">{getErrorMessage(error)}</p>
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
            <CalendarPlus className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">No events created yet</h2>
            <p className="mt-1 text-sm text-slate-600">
              Publish your first workshop, meetup, or conference on Velo.
            </p>
            <Link
              to="/organizer/events/new"
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#673DE6] px-4 py-2 text-sm font-medium text-white hover:bg-[#5730cc]"
            >
              Create your first event
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Start Date</th>
                  <th className="px-4 py-3">Registrations</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((event) => {
                  const booked = event.capacity - event.availableSeats;
                  return (
                    <tr key={event._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-900">{event.title}</p>
                        <p className="text-xs text-slate-500">
                          {event.category} &middot; {event.venue}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                        {formatEventDateTime(event.startDate)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-700">
                        <strong>{booked}</strong> / {event.capacity} seats
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <StatusBadge status={event.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/organizer/events/${event._id}/attendees`}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            <Users className="h-3.5 w-3.5" />
                            Attendees
                          </Link>
                          {event.status !== 'cancelled' && (
                            <Link
                              to={`/organizer/events/${event._id}/edit`}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              Edit
                            </Link>
                          )}
                          {event.status === 'draft' && (
                            <button
                              type="button"
                              onClick={() => publishMutation.mutate(event._id)}
                              className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Publish
                            </button>
                          )}
                          {event.status === 'published' && (
                            <button
                              type="button"
                              onClick={() => unpublishMutation.mutate(event._id)}
                              className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 hover:bg-amber-100"
                            >
                              <EyeOff className="h-3.5 w-3.5" />
                              Unpublish
                            </button>
                          )}
                          {event.status !== 'cancelled' && (
                            <button
                              type="button"
                              onClick={() => setCancelTarget(event)}
                              className="inline-flex items-center gap-1 rounded-md border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                            >
                              <XOctagon className="h-3.5 w-3.5" />
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel event?"
        description={`Are you sure you want to cancel "${cancelTarget?.title}"? Cancelled events cannot be republished.`}
        confirmLabel="Cancel event"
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
