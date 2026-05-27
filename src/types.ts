export type Category =
  | "Sport"
  | "Koncert"
  | "Gasztro"
  | "Kultúra"
  | "Társasjáték"
  | "Ismerkedés"
  | "Kirándulás"
  | "Üzleti networking";

export type EventKind = "Magánprogram" | "Partnerprogram";

export type PriceType = "Ingyenes" | "Fizetős";

export type EventStatus = "approved" | "pending";

export type UserRole = "organizer" | "admin";

export type AccountType = "user" | "partner";

export interface EventItem {
  id: number;
  title: string;
  date: string;
  time: string;
  district: string;
  location: string;
  category: Category;
  attendees: number;
  capacity: number;
  priceType: PriceType;
  priceLabel: string;
  kind: EventKind;
  organizer: string;
  organizerEmail?: string | null;
  description: string;
  imageUrl: string;
  tags: string[];
  status: EventStatus;
  circleId?: number | null;
  createdAt?: string;
  approvedAt?: string | null;
}

export interface CircleCriteria {
  minAge: number | null;
  maxAge: number | null;
  gender: string;
}

export interface CircleItem {
  id: number;
  name: string;
  description: string;
  category: Category;
  district: string;
  accent: string;
  imageUrl: string;
  memberLimit: number;
  memberCount: number;
  adminCount: number;
  criteria: CircleCriteria;
  createdBy?: string | null;
  createdAt?: string;
}

export interface GroupItem {
  id: number;
  name: string;
  description: string;
  members: number;
  category: Category;
  accent: string;
}

export interface CircleMember {
  id: number;
  circleId: number;
  userId?: string | null;
  displayName: string;
  role: "owner" | "admin" | "member";
  age?: number | null;
  gender?: string | null;
  joinedAt: string;
}

export interface CircleMessage {
  id: number;
  circleId: number;
  userId?: string | null;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface CircleDetails {
  circle: CircleItem;
  members: CircleMember[];
  messages: CircleMessage[];
  events: EventItem[];
  currentUserRole: "owner" | "admin" | "member" | "site_admin" | null;
}

export interface DashboardCircle extends CircleItem {
  currentUserRole: "owner" | "admin" | "member" | "site_admin";
}

export interface DashboardMessage extends CircleMessage {
  circleName: string;
}

export interface DashboardData {
  user: User;
  myCircles: DashboardCircle[];
  adminCircles: DashboardCircle[];
  joinedEvents: EventItem[];
  myPrograms: EventItem[];
  pendingPrograms: EventItem[];
  recentMessages: DashboardMessage[];
}

export interface SearchFilters {
  query: string;
  district: string;
  date: string;
  category: string;
  priceType: string;
  eventKind: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  accountType: AccountType;
}

export interface CreateEventPayload {
  title: string;
  category: string;
  date: string;
  time: string;
  location: string;
  district: string;
  description: string;
  capacity: number;
  kind: EventKind;
}

export interface CreateCircleEventPayload {
  title: string;
  date: string;
  time: string;
  location: string;
  district: string;
  description: string;
  capacity: number;
}

export interface CircleCriteriaPayload {
  minAge: number | null;
  maxAge: number | null;
  gender: string;
  memberLimit: number;
}
