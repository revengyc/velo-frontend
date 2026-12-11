import type {
  ApiSuccessResponse,
  BookingItem,
  EventItem,
  EventStatus,
  PaginationMeta,
  User,
  UserRole,
} from '../types/api';
import { apiClient } from './apiClient';

export interface AdminStatsResponse {
  stats: {
    totalUsers: number;
    totalOrganizers: number;
    totalEvents: number;
    publishedEvents: number;
    totalBookings: number;
    confirmedBookings: number;
    checkedInBookings: number;
  };
  recentActivity: {
    recentBookings: BookingItem[];
    recentEvents: EventItem[];
  };
}

export const adminService = {
  async getStats(signal?: AbortSignal): Promise<AdminStatsResponse> {
    const res = await apiClient.get<ApiSuccessResponse<AdminStatsResponse>>('/admin/stats', {
      signal,
    });
    return res.data.data;
  },

  async listUsers(
    params: { page?: number; role?: UserRole | ''; search?: string },
    signal?: AbortSignal,
  ): Promise<{ items: User[]; meta: PaginationMeta }> {
    const clean: Record<string, string | number> = { page: params.page ?? 1, limit: 20 };
    if (params.role) clean.role = params.role;
    if (params.search?.trim()) clean.search = params.search.trim();
    const res = await apiClient.get<ApiSuccessResponse<User[]>>('/admin/users', {
      params: clean,
      signal,
    });
    return {
      items: res.data.data,
      meta: res.data.meta ?? { page: 1, limit: 20, total: res.data.data.length, totalPages: 1 },
    };
  },

  async updateUser(
    id: string,
    payload: { role?: UserRole; isActive?: boolean },
  ): Promise<User> {
    const res = await apiClient.patch<ApiSuccessResponse<{ user: User }>>(
      `/admin/users/${id}`,
      payload,
    );
    return res.data.data.user;
  },

  async listEvents(
    params: { page?: number; status?: EventStatus | ''; search?: string },
    signal?: AbortSignal,
  ): Promise<{ items: EventItem[]; meta: PaginationMeta }> {
    const clean: Record<string, string | number> = { page: params.page ?? 1, limit: 20 };
    if (params.status) clean.status = params.status;
    if (params.search?.trim()) clean.search = params.search.trim();
    const res = await apiClient.get<ApiSuccessResponse<EventItem[]>>('/admin/events', {
      params: clean,
      signal,
    });
    return {
      items: res.data.data,
      meta: res.data.meta ?? { page: 1, limit: 20, total: res.data.data.length, totalPages: 1 },
    };
  },

  async updateEventStatus(id: string, status: EventStatus): Promise<EventItem> {
    const res = await apiClient.patch<ApiSuccessResponse<{ event: EventItem }>>(
      `/admin/events/${id}/status`,
      { status },
    );
    return res.data.data.event;
  },
};
