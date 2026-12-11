import type { ApiSuccessResponse, BookingItem, EventStatus } from '../types/api';
import { apiClient } from './apiClient';

export interface EventAttendeesResponse {
  event: {
    id: string;
    title: string;
    capacity: number;
    availableSeats: number;
    startDate: string;
    status: EventStatus;
  };
  stats: {
    confirmedCount: number;
    checkedInCount: number;
    remainingSeats: number;
  };
  attendees: BookingItem[];
}

export const attendanceService = {
  async getAttendees(eventId: string, signal?: AbortSignal): Promise<EventAttendeesResponse> {
    const res = await apiClient.get<ApiSuccessResponse<EventAttendeesResponse>>(
      `/attendance/events/${eventId}`,
      { signal },
    );
    return res.data.data;
  },

  async checkIn(
    eventId: string,
    payload: { bookingId?: string; bookingReference?: string },
  ): Promise<BookingItem> {
    const res = await apiClient.post<ApiSuccessResponse<{ booking: BookingItem }>>(
      `/attendance/events/${eventId}/check-in`,
      payload,
    );
    return res.data.data.booking;
  },
};
