export type UserRole = 'user' | 'organizer' | 'admin';

export const EVENT_CATEGORIES = [
  'AI/ML',
  'Web Development',
  'Cloud Computing',
  'Cybersecurity',
  'Data Science',
  'DevOps',
  'Mobile Development',
  'Other',
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];
export type EventStatus = 'draft' | 'published' | 'cancelled';
export type BookingStatus = 'confirmed' | 'cancelled';

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface EventItem {
  _id: string;
  title: string;
  description: string;
  category: EventCategory;
  organizerId:
    | string
    | {
        _id: string;
        name: string;
        email: string;
      };
  venue: string;
  startDate: string;
  endDate: string;
  registrationDeadline: string;
  capacity: number;
  availableSeats: number;
  status: EventStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BookingItem {
  _id: string;
  userId:
    | string
    | {
        _id: string;
        name: string;
        email: string;
      };
  eventId:
    | string
    | {
        _id: string;
        title: string;
        category: EventCategory;
        venue: string;
        startDate: string;
        endDate: string;
        status: EventStatus;
      };
  bookingReference: string;
  status: BookingStatus;
  checkedInAt: string | null;
  createdAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: Array<{ path: string; message: string }>;
}

export interface NormalizedApiError {
  status: number;
  code: string;
  message: string;
  details?: Array<{ path: string; message: string }>;
}
