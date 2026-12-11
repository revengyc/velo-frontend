import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Activity, CalendarDays, ShieldCheck, Ticket, Users } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { SkeletonBox, TableSkeleton } from '../components/Skeleton';
import { StatusBadge } from '../components/StatusBadge';
import { adminService } from '../services/adminService';
import { getErrorMessage } from '../services/apiClient';
import type { EventStatus, UserRole } from '../types/api';
import { formatEventDateTime } from '../utils/date';

type AdminTab = 'overview' | 'users' | 'events';

export default function AdminDashboardPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [userSearch, setUserSearch] = useState('');
  const [eventSearch, setEventSearch] = useState('');

  const statsQuery = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: ({ signal }) => adminService.getStats(signal),
  });

  const usersQuery = useQuery({
    queryKey: ['admin', 'users', userSearch],
    queryFn: ({ signal }) => adminService.listUsers({ search: userSearch }, signal),
    enabled: activeTab === 'users',
  });

  const eventsQuery = useQuery({
    queryKey: ['admin', 'events', eventSearch],
    queryFn: ({ signal }) => adminService.listEvents({ search: eventSearch }, signal),
    enabled: activeTab === 'events',
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, role, isActive }: { id: string; role?: UserRole; isActive?: boolean }) =>
      adminService.updateUser(id, { role, isActive }),
    onSuccess: () => {
      showToast('User updated', 'success');
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (err) => showToast('Update failed', 'error', getErrorMessage(err)),
  });

  const updateEventStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: EventStatus }) =>
      adminService.updateEventStatus(id, status),
    onSuccess: () => {
      showToast('Event status updated', 'success');
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
      void queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: (err) => showToast('Update failed', 'error', getErrorMessage(err)),
  });

  const tabClass = (tab: AdminTab) =>
    `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
      activeTab === tab
        ? 'bg-[#673DE6] text-white'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-[#673DE6]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Admin Console</h1>
            <p className="text-sm text-slate-600">
              Platform-wide metrics, user roles, and event moderation.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={tabClass('overview')}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={tabClass('users')}
          >
            Users
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('events')}
            className={tabClass('events')}
          >
            Events
          </button>
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="mt-6 space-y-6">
          {statsQuery.isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonBox key={i} className="h-24 w-full rounded-xl" />
              ))}
            </div>
          ) : statsQuery.isError ? (
            <div className="rounded-xl border border-rose-200 bg-white p-6 text-sm text-rose-700">
              {getErrorMessage(statsQuery.error)}
            </div>
          ) : (
            statsQuery.data && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                      <span>Total Users</span>
                      <Users className="h-4 w-4 text-slate-400" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-slate-900">
                      {statsQuery.data.stats.totalUsers}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {statsQuery.data.stats.totalOrganizers} organizers
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                      <span>Total Events</span>
                      <CalendarDays className="h-4 w-4 text-slate-400" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-slate-900">
                      {statsQuery.data.stats.totalEvents}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {statsQuery.data.stats.publishedEvents} published
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                      <span>Confirmed Bookings</span>
                      <Ticket className="h-4 w-4 text-slate-400" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-slate-900">
                      {statsQuery.data.stats.confirmedBookings}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {statsQuery.data.stats.totalBookings} total records
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                      <span>Checked-In Attendees</span>
                      <Activity className="h-4 w-4 text-slate-400" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-[#673DE6]">
                      {statsQuery.data.stats.checkedInBookings}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Verified event check-ins</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <h2 className="text-sm font-semibold text-slate-900">Recent Bookings</h2>
                    <div className="mt-4 divide-y divide-slate-100">
                      {statsQuery.data.recentActivity.recentBookings.length === 0 ? (
                        <p className="text-xs text-slate-500">No recent bookings.</p>
                      ) : (
                        statsQuery.data.recentActivity.recentBookings.map((b) => {
                          const u = typeof b.userId === 'object' ? b.userId : null;
                          const e = typeof b.eventId === 'object' ? b.eventId : null;
                          return (
                            <div key={b._id} className="flex items-center justify-between py-2.5">
                              <div className="min-w-0">
                                <p className="truncate text-xs font-medium text-slate-900">
                                  {u?.name ?? 'User'} &rarr; {e?.title ?? 'Event'}
                                </p>
                                <p className="font-mono text-[11px] text-slate-500">
                                  {b.bookingReference} &middot; {formatEventDateTime(b.createdAt)}
                                </p>
                              </div>
                              <StatusBadge status={b.status} />
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <h2 className="text-sm font-semibold text-slate-900">Recently Created Events</h2>
                    <div className="mt-4 divide-y divide-slate-100">
                      {statsQuery.data.recentActivity.recentEvents.length === 0 ? (
                        <p className="text-xs text-slate-500">No events created yet.</p>
                      ) : (
                        statsQuery.data.recentActivity.recentEvents.map((e) => {
                          const org = typeof e.organizerId === 'object' ? e.organizerId : null;
                          return (
                            <div key={e._id} className="flex items-center justify-between py-2.5">
                              <div className="min-w-0">
                                <p className="truncate text-xs font-medium text-slate-900">
                                  {e.title}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  by {org?.name ?? 'Organizer'} &middot; {e.category}
                                </p>
                              </div>
                              <StatusBadge status={e.status} />
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              </>
            )
          )}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="mt-6 space-y-4">
          <input
            type="text"
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            placeholder="Search users by name or email..."
            className="w-full max-w-sm rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#673DE6] focus:outline-none focus:ring-2 focus:ring-[#673DE6]/20"
          />

          {usersQuery.isLoading ? (
            <TableSkeleton rows={5} />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {usersQuery.data?.items.map((u) => {
                    const userId = u._id ?? u.id;
                    const isSelf = userId === currentUser?.id;
                    return (
                      <tr key={userId} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-900">{u.name}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            disabled={isSelf || updateUserMutation.isPending}
                            value={u.role}
                            onChange={(e) =>
                              updateUserMutation.mutate({
                                id: userId,
                                role: e.target.value as UserRole,
                              })
                            }
                            aria-label={`Role for ${u.name}`}
                            className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs capitalize disabled:opacity-60"
                          >
                            <option value="user">User</option>
                            <option value="organizer">Organizer</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge
                            status={u.isActive ? 'active' : 'inactive'}
                            label={u.isActive ? 'Active' : 'Disabled'}
                          />
                        </td>
                        <td className="px-4 py-3 text-right">
                          {!isSelf && (
                            <button
                              type="button"
                              disabled={updateUserMutation.isPending}
                              onClick={() =>
                                updateUserMutation.mutate({
                                  id: userId,
                                  isActive: !u.isActive,
                                })
                              }
                              className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                            >
                              {u.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'events' && (
        <div className="mt-6 space-y-4">
          <input
            type="text"
            value={eventSearch}
            onChange={(e) => setEventSearch(e.target.value)}
            placeholder="Search events by title or venue..."
            className="w-full max-w-sm rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#673DE6] focus:outline-none focus:ring-2 focus:ring-[#673DE6]/20"
          />

          {eventsQuery.isLoading ? (
            <TableSkeleton rows={5} />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Event</th>
                    <th className="px-4 py-3">Organizer</th>
                    <th className="px-4 py-3">Seats</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {eventsQuery.data?.items.map((evt) => {
                    const org = typeof evt.organizerId === 'object' ? evt.organizerId : null;
                    return (
                      <tr key={evt._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-900">{evt.title}</p>
                          <p className="text-xs text-slate-500">
                            {evt.category} &middot; {formatEventDateTime(evt.startDate)}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {org?.name ?? 'Organizer'}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-700">
                          {evt.availableSeats} / {evt.capacity}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={evt.status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <select
                            value={evt.status}
                            disabled={updateEventStatusMutation.isPending}
                            onChange={(e) =>
                              updateEventStatusMutation.mutate({
                                id: evt._id,
                                status: e.target.value as EventStatus,
                              })
                            }
                            aria-label={`Status for ${evt.title}`}
                            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs capitalize"
                          >
                            <option value="draft">Draft</option>
                            <option value="published">Published</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
