export enum ViewMode {
  AUTH_LOGIN = 'AUTH_LOGIN',
  AUTH_SIGNUP = 'AUTH_SIGNUP',
  AUTH_ADMIN_LOGIN = 'AUTH_ADMIN_LOGIN',
  USER_HOME = 'USER_HOME',
  USER_CREATE_EVENT = 'USER_CREATE_EVENT',
  USER_FEST_DETAILS = 'USER_FEST_DETAILS',
  ADMIN_DASHBOARD = 'ADMIN_DASHBOARD',
  ADMIN_EVENT_EDIT = 'ADMIN_EVENT_EDIT',
}

export type UserRole = 'student' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string; // For local auth simulation
  role: UserRole;
  collegeName?: string;
  department?: string;
  year?: string;
  mobile?: string;
}

export interface SubEvent {
  id: string;
  title: string;
  description: string;
  fee: number;
  slots: number;
  registeredCount: number;
  time: string;
  venue: string;
}

export interface Attendee {
  id: string;
  name: string;
  email: string;
  collegeName: string;
  department: string;
  year: string;
  mobile: string;
  ticketCode: string;
  registeredAt: string;
  status: 'confirmed' | 'checked-in' | 'cancelled';
  subEventId: string;
  subEventTitle: string;
  eventId: string; // Link to parent event
  ticketSent?: boolean; // NEW: Track if ticket email sent
}

export interface Announcement {
  id: string;
  date: string;
  title: string;
  content: string;
  sent: boolean;
}

export type EventType = 'Symposium' | 'Hackathon' | 'Workshop' | 'Cultural' | 'Technical' | 'Other';

export interface Event {
  id: string;
  title: string;
  eventType: EventType;
  collegeName: string;
  organizerName: string;
  organizerEmail: string; // To link ownership
  upiMobile: string; // For GPay
  date: string;
  location: string;
  imageUrl: string;
  description: string;
  tags: string[];
  subEvents: SubEvent[];
  attendees: Attendee[]; // In a real app, this would be a separate relation, but okay for local storage
  announcements: Announcement[];
  reminder24hSent?: boolean; // NEW: Track 24h reminder
  reminder2hSent?: boolean;  // NEW: Track 2h reminder
}

export interface ScheduleItem {
  id: string;
  time: string;
  title: string;
  speaker: string;
  description: string;
}