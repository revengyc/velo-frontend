import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import { useToast } from '../hooks/useToast';
import { SkeletonBox } from '../components/Skeleton';
import { getErrorMessage } from '../services/apiClient';
import { eventsService } from '../services/eventsService';
import { EVENT_CATEGORIES } from '../types/api';
import { toDateTimeLocalValue } from '../utils/date';

const eventFormSchema = z
  .object({
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
    description: z.string().trim().min(10, 'Description must be at least 10 characters').max(5000),
    category: z.enum(EVENT_CATEGORIES),
    venue: z.string().trim().min(2, 'Venue is required').max(240),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
    registrationDeadline: z.string().min(1, 'Registration deadline is required'),
    capacity: z.number().int().min(1, 'Capacity must be at least 1').max(100000),
    status: z.enum(['draft', 'published']),
  })
  .superRefine((data, ctx) => {
    const start = new Date(data.startDate);
    const end = new Date(data.endDate);
    const deadline = new Date(data.registrationDeadline);
    if (end <= start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: 'End date must be after start date',
      });
    }
    if (deadline > start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['registrationDeadline'],
        message: 'Registration deadline cannot be after start date',
      });
    }
  });

type EventFormValues = z.infer<typeof eventFormSchema>;

export default function OrganizerEventFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: existingEvent, isLoading } = useQuery({
    queryKey: ['events', 'detail', id],
    queryFn: ({ signal }) => eventsService.getById(id!, signal),
    enabled: isEdit,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      category: 'AI/ML',
      capacity: 50,
      status: 'published',
    },
  });

  useEffect(() => {
    if (existingEvent) {
      reset({
        title: existingEvent.title,
        description: existingEvent.description,
        category: existingEvent.category,
        venue: existingEvent.venue,
        startDate: toDateTimeLocalValue(existingEvent.startDate),
        endDate: toDateTimeLocalValue(existingEvent.endDate),
        registrationDeadline: toDateTimeLocalValue(existingEvent.registrationDeadline),
        capacity: existingEvent.capacity,
        status: existingEvent.status === 'published' ? 'published' : 'draft',
      });
    }
  }, [existingEvent, reset]);

  const onSubmit = async (values: EventFormValues) => {
    try {
      const payload = {
        title: values.title,
        description: values.description,
        category: values.category,
        venue: values.venue,
        startDate: new Date(values.startDate).toISOString(),
        endDate: new Date(values.endDate).toISOString(),
        registrationDeadline: new Date(values.registrationDeadline).toISOString(),
        capacity: values.capacity,
      };

      if (isEdit && id) {
        await eventsService.update(id, payload);
        showToast('Event updated', 'success');
      } else {
        await eventsService.create({ ...payload, status: values.status });
        showToast('Event created', 'success');
      }
      void queryClient.invalidateQueries({ queryKey: ['organizer', 'events'] });
      void queryClient.invalidateQueries({ queryKey: ['events'] });
      navigate('/organizer');
    } catch (err) {
      showToast('Failed to save event', 'error', getErrorMessage(err));
    }
  };

  if (isEdit && isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <SkeletonBox className="h-8 w-48" />
        <SkeletonBox className="mt-6 h-96 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/organizer"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to organizer dashboard
      </Link>

      <div className="mt-5 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <h1 className="text-xl font-bold text-slate-900">
          {isEdit ? 'Edit Tech Event' : 'Create Tech Event'}
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Configure event schedule, venue, technology domain, and seat capacity.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-slate-700">
              Event title
            </label>
            <input
              id="title"
              type="text"
              {...register('title')}
              placeholder="e.g., Distributed Systems & Kubernetes Workshop"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#673DE6] focus:outline-none focus:ring-2 focus:ring-[#673DE6]/20"
            />
            {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-slate-700">
                Category
              </label>
              <select
                id="category"
                {...register('category')}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#673DE6] focus:outline-none focus:ring-2 focus:ring-[#673DE6]/20"
              >
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="capacity" className="block text-sm font-medium text-slate-700">
                Maximum capacity
              </label>
              <input
                id="capacity"
                type="number"
                min={1}
                {...register('capacity', { valueAsNumber: true })}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#673DE6] focus:outline-none focus:ring-2 focus:ring-[#673DE6]/20"
              />
              {errors.capacity && (
                <p className="mt-1 text-xs text-rose-600">{errors.capacity.message}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="venue" className="block text-sm font-medium text-slate-700">
              Venue or online link description
            </label>
            <input
              id="venue"
              type="text"
              {...register('venue')}
              placeholder="e.g., Bengaluru Tech Hub or Online (Live)"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#673DE6] focus:outline-none focus:ring-2 focus:ring-[#673DE6]/20"
            />
            {errors.venue && <p className="mt-1 text-xs text-rose-600">{errors.venue.message}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-slate-700">
                Start date &amp; time
              </label>
              <input
                id="startDate"
                type="datetime-local"
                {...register('startDate')}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#673DE6] focus:outline-none focus:ring-2 focus:ring-[#673DE6]/20"
              />
              {errors.startDate && (
                <p className="mt-1 text-xs text-rose-600">{errors.startDate.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-slate-700">
                End date &amp; time
              </label>
              <input
                id="endDate"
                type="datetime-local"
                {...register('endDate')}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#673DE6] focus:outline-none focus:ring-2 focus:ring-[#673DE6]/20"
              />
              {errors.endDate && (
                <p className="mt-1 text-xs text-rose-600">{errors.endDate.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="registrationDeadline"
                className="block text-sm font-medium text-slate-700"
              >
                Registration deadline
              </label>
              <input
                id="registrationDeadline"
                type="datetime-local"
                {...register('registrationDeadline')}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#673DE6] focus:outline-none focus:ring-2 focus:ring-[#673DE6]/20"
              />
              {errors.registrationDeadline && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.registrationDeadline.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              id="description"
              rows={5}
              {...register('description')}
              placeholder="Describe the agenda, prerequisites, and key takeaways..."
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#673DE6] focus:outline-none focus:ring-2 focus:ring-[#673DE6]/20"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>
            )}
          </div>

          {!isEdit && (
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-slate-700">
                Initial status
              </label>
              <select
                id="status"
                {...register('status')}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#673DE6] focus:outline-none focus:ring-2 focus:ring-[#673DE6]/20"
              >
                <option value="published">Published (Visible immediately)</option>
                <option value="draft">Draft (Save for later)</option>
              </select>
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Link
              to="/organizer"
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-[#673DE6] px-5 py-2 text-sm font-medium text-white hover:bg-[#5730cc] disabled:opacity-60"
            >
              {isSubmitting ? 'Saving...' : isEdit ? 'Save changes' : 'Create event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
