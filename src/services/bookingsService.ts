import type { ApiSuccessResponse, BookingItem, PaginationMeta } from '../types/api';
import { apiClient } from './apiClient';

export const bookingsService = {
  async create(eventId: string, idempotencyKey: string): Promise<BookingItem> {
    const res = await apiClient.post<ApiSuccessResponse<{ booking: BookingItem }>>(
      '/bookings',
      { eventId },
      { headers: { 'Idempotency-Key': idempotencyKey } },
    );
    return res.data.data.booking;
  },

  async myBookings(
    page = 1,
    signal?: AbortSignal,
  ): Promise<{ items: BookingItem[]; meta: PaginationMeta }> {
    const res = await apiClient.get<ApiSuccessResponse<BookingItem[]>>('/users/bookings', {
      params: { page, limit: 15 },
      signal,
    });
    return {
      items: res.data.data,
      meta: res.data.meta ?? { page: 1, limit: 15, total: res.data.data.length, totalPages: 1 },
    };
  },

  async cancel(bookingId: string): Promise<BookingItem> {
    const res = await apiClient.post<ApiSuccessResponse<{ booking: BookingItem }>>(
      `/bookings/${bookingId}/cancel`,
    );
    return res.data.data.booking;
  },
};
