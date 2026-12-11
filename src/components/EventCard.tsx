import { ArrowRight, Calendar, CalendarDays, MapPin, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { EventItem } from '../types/api';
import { formatEventDateTime } from '../utils/date';

export function EventCard({ event }: { event: EventItem }) {
  const isSoldOut = event.availableSeats === 0;
  const deadlinePassed = new Date(event.registrationDeadline) <= new Date();

  return (
    <article className="event-card group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-[0_8px_24px_-20px_rgba(30,41,59,0.38)] sm:p-5">
      <div>
        <div className="relative mb-4 flex min-h-28 items-end justify-between overflow-hidden rounded-xl bg-gradient-to-br from-violet-700 via-violet-600 to-indigo-600 p-4 text-white">
          <div className="pointer-events-none absolute -right-7 -top-12 h-36 w-36 rounded-full border border-white/15" />
          <div className="pointer-events-none absolute -right-1 -top-6 h-24 w-24 rounded-full border border-white/15" />
          <div className="relative">
            <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-violet-100/80">
              Coming up
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight">
              {new Date(event.startDate).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })}
            </p>
          </div>
          <CalendarDays className="relative mb-1 mr-1 h-10 w-10 text-white/85 drop-shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-[-6deg]" />
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full border border-violet-100 bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-700">
            {event.category}
          </span>
          {isSoldOut ? (
            <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700">Sold out</span>
          ) : deadlinePassed ? (
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">Registration closed</span>
          ) : (
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
              {event.availableSeats} seats left
            </span>
          )}
        </div>

        <h3 className="mt-3 line-clamp-2 text-lg font-semibold leading-snug tracking-[-0.025em] text-slate-900">
          <Link to={`/events/${event._id}`} className="group-hover:text-violet-700">
            {event.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-[13px] leading-5 text-slate-600">{event.description}</p>
      </div>

      <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>{formatEventDateTime(event.startDate)}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{event.venue}</span>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="inline-flex items-center gap-1.5 text-slate-500">
            <Users className="h-3.5 w-3.5" />
            {event.capacity - event.availableSeats} / {event.capacity} booked
          </span>
          <Link
            to={`/events/${event._id}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700 transition-all hover:bg-violet-600 hover:text-white"
          >
            View details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
