import type {
  CircleDetails,
  CircleItem,
  CircleCriteriaPayload,
  CreateCircleEventPayload,
  CreateEventPayload,
  DashboardData,
  EventItem,
  User,
} from "./types";

interface AuthResponse {
  token: string;
  user: User;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Váratlan hiba történt.");
  }

  return data as T;
}

function authHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function fetchEvents() {
  return request<{ events: EventItem[] }>("/api/events");
}

export async function fetchCircles() {
  return request<{ circles: CircleItem[] }>("/api/circles");
}

export async function fetchCircleDetails(circleId: number, token?: string) {
  return request<CircleDetails>(`/api/circles/${circleId}`, {
    headers: token ? authHeaders(token) : undefined,
  });
}

export async function fetchMe(token: string) {
  return request<{ user: User | null }>("/api/auth/me", {
    headers: authHeaders(token),
  });
}

export async function fetchDashboard(token: string) {
  return request<DashboardData>("/api/dashboard", {
    headers: authHeaders(token),
  });
}

export async function login(email: string, password: string) {
  return request<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function signup(name: string, email: string, password: string) {
  return request<AuthResponse>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export async function createEvent(token: string, payload: CreateEventPayload) {
  return request<{ event: EventItem }>("/api/events", {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export async function joinEvent(token: string, eventId: number) {
  return request<{ event: EventItem; joinedEvents: EventItem[] }>(`/api/events/${eventId}/join`, {
    method: "POST",
    headers: authHeaders(token),
  });
}

export async function joinCircle(token: string, circleId: number, payload: { age: number; gender: string }) {
  return request<CircleDetails>(`/api/circles/${circleId}/join`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export async function sendCircleMessage(token: string, circleId: number, message: string) {
  return request<CircleDetails>(`/api/circles/${circleId}/messages`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ message }),
  });
}

export async function addCircleAdmin(token: string, circleId: number, email: string) {
  return request<CircleDetails>(`/api/circles/${circleId}/admins`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ email }),
  });
}

export async function updateCircleCriteria(token: string, circleId: number, payload: CircleCriteriaPayload) {
  return request<CircleDetails>(`/api/circles/${circleId}/criteria`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export async function updateCircleCover(token: string, circleId: number, imageUrl: string) {
  return request<CircleDetails>(`/api/circles/${circleId}/cover`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify({ imageUrl }),
  });
}

export async function removeCircleMember(token: string, circleId: number, memberId: number) {
  return request<CircleDetails>(`/api/circles/${circleId}/members/${memberId}/remove`, {
    method: "POST",
    headers: authHeaders(token),
  });
}

export async function createCircleEvent(token: string, circleId: number, payload: CreateCircleEventPayload) {
  return request<{ event: EventItem }>(`/api/circles/${circleId}/events`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export async function updateProfile(token: string, accountType: User["accountType"]) {
  return request<{ user: User }>("/api/profile", {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify({ accountType }),
  });
}

export async function fetchPendingEvents(token: string) {
  return request<{ events: EventItem[] }>("/api/admin/events/pending", {
    headers: authHeaders(token),
  });
}

export async function approveEvent(token: string, eventId: number) {
  return request<{ event: EventItem }>(`/api/admin/events/${eventId}/approve`, {
    method: "POST",
    headers: authHeaders(token),
  });
}
