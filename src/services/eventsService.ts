import type {
  ApiSuccessResponse,
  EventCategory,
  EventItem,
  PaginationMeta,
} from '../types/api';
import { apiClient } from './apiClient';

export interface ListEventsParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: EventCategory | '';
  location?: string;
  dateFrom?: string;
  dateTo?: string;
  availableOnly?: boolean;
}

export interface CreateEventPayload {
  title: string;
  description: string;
  category: EventCategory;
  venue: string;
  startDate: string;
  endDate: string;
  registrationDeadline: string;
  capacity: number;
  status?: 'draft' | 'published';
}

export const eventsService = {
  async listPublic(
    params: ListEventsParams,
    signal?: AbortSignal,
  ): Promise<{ items: EventItem[]; meta: PaginationMeta }> {
    const cleanParams: Record<string, string | number | boolean> = {};
    if (params.page) cleanParams.page = params.page;
    if (params.limit) cleanParams.limit = params.limit;
    if (params.search?.trim()) cleanParams.search = params.search.trim();
    if (params.category) cleanParams.category = params.category;
    if (params.location?.trim()) cleanParams.location = params.location.trim();
    if (params.dateFrom) cleanParams.dateFrom = params.dateFrom;
    if (params.dateTo) cleanParams.dateTo = params.dateTo;
    if (params.availableOnly) cleanParams.availableOnly = 'true';

    const res = await apiClient.get<ApiSuccessResponse<EventItem[]>>('/events', {
      params: cleanParams,
      signal,
    });
    return {
      items: res.data.data,
      meta: res.data.meta ?? { page: 1, limit: 12, total: res.data.data.length, totalPages: 1 },
    };
  },

  async getById(id: string, signal?: AbortSignal): Promise<EventItem> {
    const res = await apiClient.get<ApiSuccessResponse<{ event: EventItem }>>(`/events/${id}`, {
      signal,
    });
    return res.data.data.event;
  },

  async listOrganizerMine(
    page = 1,
    signal?: AbortSignal,
  ): Promise<{ items: EventItem[]; meta: PaginationMeta }> {
    const res = await apiClient.get<ApiSuccessResponse<EventItem[]>>('/events/organizer/mine', {
      params: { page, limit: 20 },
      signal,
    });
    return {
      items: res.data.data,
      meta: res.data.meta ?? { page: 1, limit: 20, total: res.data.data.length, totalPages: 1 },
    };
  },

  async create(payload: CreateEventPayload): Promise<EventItem> {
    const res = await apiClient.post<ApiSuccessResponse<{ event: EventItem }>>('/events', payload);
    return res.data.data.event;
  },

  async update(id: string, payload: Partial<CreateEventPayload>): Promise<EventItem> {
    const res = await apiClient.patch<ApiSuccessResponse<{ event: EventItem }>>(
      `/events/${id}`,
      payload,
    );
    return res.data.data.event;
  },

  async publish(id: string): Promise<EventItem> {
    const res = await apiClient.post<ApiSuccessResponse<{ event: EventItem }>>(
      `/events/${id}/publish`,
    );
    return res.data.data.event;
  },

  async unpublish(id: string): Promise<EventItem> {
    const res = await apiClient.post<ApiSuccessResponse<{ event: EventItem }>>(
      `/events/${id}/unpublish`,
    );
    return res.data.data.event;
  },

  async cancel(id: string): Promise<EventItem> {
    const res = await apiClient.post<ApiSuccessResponse<{ event: EventItem }>>(
      `/events/${id}/cancel`,
    );
    return res.data.data.event;
  },
};
