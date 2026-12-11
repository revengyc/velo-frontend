import { useQuery } from '@tanstack/react-query';
import {
  ArrowDown,
  ArrowUpRight,
  CalendarDays,
  CalendarX,
  ChevronLeft,
  ChevronRight,
  Filter,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EventCard } from '../components/EventCard';
import { EventCardSkeleton } from '../components/Skeleton';
import { getErrorMessage } from '../services/apiClient';
import { eventsService } from '../services/eventsService';
import { EVENT_CATEGORIES, type EventCategory } from '../types/api';

export default function EventsDiscoveryPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<EventCategory | ''>('');
  const [location, setLocation] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['events', 'public', { page, search, category, location, dateFrom, availableOnly }],
    queryFn: ({ signal }) =>
      eventsService.listPublic(
        {
          page,
          limit: 9,
          search,
          category,
          location,
          dateFrom,
          availableOnly,
        },
        signal,
      ),
  });

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setLocation('');
    setDateFrom('');
    setAvailableOnly(false);
    setPage(1);
  };

  const hasActiveFilters = Boolean(search || category || location || dateFrom || availableOnly);

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
      <section className="hero-panel relative isolate overflow-hidden rounded-[1.75rem] px-6 py-9 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
        <div className="pointer-events-none absolute -right-20 -top-32 -z-10 h-80 w-80 rounded-full border border-violet-200/50" />
        <div className="pointer-events-none absolute -right-8 -top-20 -z-10 h-56 w-56 rounded-full border border-violet-200/50" />
        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-200/80 bg-white/70 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.13em] text-violet-700 shadow-sm shadow-violet-950/5">
              <Sparkles className="h-3.5 w-3.5" />
              Ideas grow better together
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-[-0.055em] text-slate-950 sm:text-5xl lg:text-[3.6rem]">
              Find your people.
              <span className="mt-1 block bg-gradient-to-r from-violet-700 via-violet-600 to-indigo-600 bg-clip-text text-transparent">
                Find your next idea.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
              Meet the makers, thinkers, and curious minds shaping what comes next. Find a room
              where you can learn something new.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#events"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-violet-600/25"
              >
                Explore events
                <ArrowDown className="h-4 w-4" />
              </a>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-white/90 bg-white/65 px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm hover:border-violet-200 hover:bg-white"
              >
                Join the community
                <ArrowUpRight className="h-4 w-4 text-violet-600" />
              </Link>
            </div>
          </div>

          <div className="relative mx-auto hidden w-full max-w-sm lg:block">
            <div className="absolute inset-8 rounded-full bg-violet-400/20 blur-3xl" />
            <div className="relative rotate-2 rounded-[1.6rem] border border-white/90 bg-white/75 p-5 shadow-[0_28px_70px_-30px_rgba(62,43,130,0.38)] backdrop-blur-xl transition-transform duration-500 hover:rotate-0">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                  Your next great story
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <CalendarDays className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-6 rounded-2xl bg-gradient-to-br from-violet-600 via-violet-600 to-indigo-600 p-5 text-white shadow-lg shadow-violet-700/20">
                <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-violet-50">
                  LEARN · SHARE · BUILD
                </span>
                <p className="mt-4 max-w-[15rem] text-2xl font-semibold leading-tight tracking-[-0.04em]">
                  Good things happen when curious people meet.
                </p>
                <div className="mt-7 flex items-center justify-between border-t border-white/20 pt-4">
                  <span className="text-xs text-violet-100">Your community is out there</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3 px-1">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-slate-800">A little curiosity goes far</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">Start with one event.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div id="events" className="mt-11 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-600">The good stuff</p>
          <h2 className="mt-1 text-2xl font-bold tracking-[-0.04em] text-slate-950 sm:text-3xl">
            Upcoming events
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Fresh ideas, new skills, and great people—all in one place.
          </p>
        </div>
        {data?.meta && (
          <p className="text-sm font-medium text-slate-500">
            Showing <span className="font-semibold text-slate-800">{data.items.length}</span> of{' '}
            {data.meta.total} events
          </p>
        )}
      </div>

      {/* Filters Bar */}
      <section
        aria-label="Event filters"
        className="mt-5 rounded-2xl border border-white bg-white/85 p-4 shadow-[0_12px_40px_-30px_rgba(30,41,59,0.42)] ring-1 ring-slate-200/75 backdrop-blur-sm sm:p-5"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by title, topic, or venue..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#673DE6] focus:outline-none focus:ring-2 focus:ring-[#673DE6]/20"
            />
          </div>

          <div>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value as EventCategory | '');
                setPage(1);
              }}
              aria-label="Filter by category"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#673DE6] focus:outline-none focus:ring-2 focus:ring-[#673DE6]/20"
            >
              <option value="">All Categories</option>
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <input
              type="text"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setPage(1);
              }}
              placeholder="City or Online"
              aria-label="Filter by location"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#673DE6] focus:outline-none focus:ring-2 focus:ring-[#673DE6]/20"
            />
          </div>

          <div>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
              aria-label="Filter from date"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#673DE6] focus:outline-none focus:ring-2 focus:ring-[#673DE6]/20"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => {
                setAvailableOnly(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 rounded border-slate-300 text-[#673DE6] focus:ring-[#673DE6]"
            />
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            Only show events with available seats
          </label>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#673DE6] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* Content */}
      <div className="mt-6">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <EventCardSkeleton key={idx} />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-rose-200 bg-white p-8 text-center">
            <p className="text-sm font-medium text-rose-700">
              {getErrorMessage(error, 'Failed to load events')}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-lg bg-[#673DE6] px-4 py-2 text-sm font-medium text-white hover:bg-[#5730cc]"
            >
              Try again
            </button>
          </div>
        ) : !data || data.items.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <CalendarX className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">No matching events</h2>
            <p className="mt-1 text-sm text-slate-600">
              Try adjusting your search keywords or clearing active filters.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {data.items.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>

            {data.meta.totalPages > 1 && (
              <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5">
                <p className="text-xs text-slate-600">
                  Page {data.meta.page} of {data.meta.totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= data.meta.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
