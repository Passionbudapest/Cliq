import { useEffect, useMemo, useState } from "react";
import { fetchCircles, fetchDashboard, fetchEvents, fetchMe, joinEvent } from "./api";
import { AdminPanel } from "./components/AdminPanel";
import { AuthModal } from "./components/AuthModal";
import { BusinessSection } from "./components/BusinessSection";
import { CircleDetailModal } from "./components/CircleDetailModal";
import { CreateEventForm } from "./components/CreateEventForm";
import { DashboardPage } from "./components/DashboardPage";
import { EventDetailModal } from "./components/EventDetailModal";
import { EventList } from "./components/EventList";
import { Footer } from "./components/Footer";
import { GroupSection } from "./components/GroupSection";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { PartnersPage } from "./components/PartnersPage";
import { ProfilePage } from "./components/ProfilePage";
import { districts } from "./data/mockData";
import type { CircleItem, EventItem, SearchFilters, User } from "./types";

type ActiveView = "home" | "dashboard" | "create" | "profile" | "partners";

const authStorageKey = "cliq_auth_token";

function getStoredToken() {
  try {
    return globalThis.localStorage?.getItem(authStorageKey) ?? "";
  } catch {
    return "";
  }
}

function storeToken(token: string) {
  try {
    globalThis.localStorage?.setItem(authStorageKey, token);
  } catch {
    // The in-app browser can run without localStorage. Session state still works in memory.
  }
}

function clearStoredToken() {
  try {
    globalThis.localStorage?.removeItem(authStorageKey);
  } catch {
    // Ignore storage unavailability.
  }
}

const initialFilters: SearchFilters = {
  query: "",
  district: "",
  date: "",
  category: "",
  priceType: "",
  eventKind: "",
};

function normalizeSearchText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function getSearchTokens(query: string) {
  return normalizeSearchText(query).split(/\s+/).filter(Boolean);
}

function includesToken(value: string, token: string) {
  return normalizeSearchText(value).includes(token);
}

function getEventRelevanceScore(event: EventItem, query: string) {
  const tokens = getSearchTokens(query);

  if (tokens.length === 0) {
    return getDefaultEventScore(event);
  }

  let score = 0;

  for (const token of tokens) {
    if (includesToken(event.title, token)) score += 90;
    if (includesToken(event.category, token)) score += 70;
    if (event.tags.some((tag) => includesToken(tag, token))) score += 55;
    if (includesToken(event.location, token)) score += 40;
    if (includesToken(event.district, token)) score += 35;
    if (includesToken(event.organizer, token)) score += 25;
    if (includesToken(event.description, token)) score += 15;
  }

  if (event.kind === "Partnerprogram") score += 6;
  score += Math.min(event.attendees / Math.max(event.capacity, 1), 1) * 8;

  return score;
}

function getDefaultEventScore(event: EventItem) {
  const partnerBoost = event.kind === "Partnerprogram" ? 25 : 0;
  const attendanceBoost = Math.min(event.attendees / Math.max(event.capacity, 1), 1) * 20;
  const dateTime = new Date(`${event.date}T${event.time}`).getTime();
  const now = Date.now();
  const daysFromNow = Math.max(0, (dateTime - now) / 86_400_000);
  const upcomingBoost = Math.max(0, 30 - Math.min(daysFromNow, 30));

  return partnerBoost + attendanceBoost + upcomingBoost;
}

function App() {
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [circles, setCircles] = useState<CircleItem[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [isLoadingCircles, setIsLoadingCircles] = useState(true);
  const [eventError, setEventError] = useState("");
  const [circleError, setCircleError] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [selectedCircle, setSelectedCircle] = useState<CircleItem | null>(null);
  const [joinedEvents, setJoinedEvents] = useState<Set<number>>(new Set());
  const [authToken, setAuthToken] = useState(getStoredToken);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "signup" | null>(null);
  const [adminRefreshKey, setAdminRefreshKey] = useState(0);
  const [dashboardRefreshKey, setDashboardRefreshKey] = useState(0);
  const [activeView, setActiveView] = useState<ActiveView>("home");

  async function loadEvents() {
    setIsLoadingEvents(true);
    setEventError("");

    try {
      const response = await fetchEvents();
      setEvents(response.events);
    } catch (error) {
      setEventError(error instanceof Error ? error.message : "Nem sikerült betölteni a programokat.");
    } finally {
      setIsLoadingEvents(false);
    }
  }

  async function loadCircles() {
    setIsLoadingCircles(true);
    setCircleError("");

    try {
      const response = await fetchCircles();
      setCircles(response.circles);
    } catch (error) {
      setCircleError(error instanceof Error ? error.message : "Nem sikerült betölteni a köröket.");
    } finally {
      setIsLoadingCircles(false);
    }
  }

  useEffect(() => {
    void loadEvents();
    void loadCircles();
  }, []);

  useEffect(() => {
    if (!authToken) {
      setCurrentUser(null);
      setJoinedEvents(new Set());
      return;
    }

    fetchMe(authToken)
      .then((response) => {
        if (response.user) {
          setCurrentUser(response.user);
          setActiveView((currentView) => (currentView === "home" ? "dashboard" : currentView));
        } else {
          clearStoredToken();
          setAuthToken("");
          setCurrentUser(null);
        }
      })
      .catch(() => {
        clearStoredToken();
        setAuthToken("");
        setCurrentUser(null);
      });
  }, [authToken]);

  useEffect(() => {
    if (!authToken || !currentUser) {
      return;
    }

    fetchDashboard(authToken)
      .then((response) => {
        setJoinedEvents(new Set(response.joinedEvents.map((event) => event.id)));
      })
      .catch(() => {
        // The dashboard itself will show a load error if the user opens it.
      });
  }, [authToken, currentUser, dashboardRefreshKey]);

  const updateFilters = (updates: Partial<SearchFilters>) => {
    setFilters((current) => ({ ...current, ...updates }));
  };

  const filteredEvents = useMemo(() => {
    const hasQuery = getSearchTokens(filters.query).length > 0;

    return events
      .filter((event) => {
        return (
          (!hasQuery || getEventRelevanceScore(event, filters.query) > 0) &&
          (!filters.district || event.district === filters.district) &&
          (!filters.date || event.date === filters.date) &&
          (!filters.category || event.category === filters.category) &&
          (!filters.priceType || event.priceType === filters.priceType) &&
          (!filters.eventKind || event.kind === filters.eventKind)
        );
      })
      .sort((first, second) => {
        const scoreDifference =
          getEventRelevanceScore(second, filters.query) - getEventRelevanceScore(first, filters.query);

        return scoreDifference || first.date.localeCompare(second.date);
      });
  }, [events, filters]);

  const featuredEvents = useMemo(
    () =>
      [...events]
        .sort((first, second) => {
          const firstScore = first.kind === "Partnerprogram" ? 0 : 1;
          const secondScore = second.kind === "Partnerprogram" ? 0 : 1;
          return firstScore - secondScore || first.date.localeCompare(second.date);
        })
        .slice(0, 5),
    [events],
  );

  const recommendedEvents = useMemo(() => {
    return filteredEvents.slice(0, 4);
  }, [filteredEvents]);

  const similarEvents = useMemo(() => {
    if (!selectedEvent) {
      return [];
    }

    return events
      .filter((event) => event.id !== selectedEvent.id && event.category === selectedEvent.category)
      .concat(events.filter((event) => event.id !== selectedEvent.id && event.category !== selectedEvent.category))
      .slice(0, 3);
  }, [events, selectedEvent]);

  const handleJoinEvent = async (eventId: number) => {
    if (!currentUser || !authToken) {
      setAuthMode("login");
      return;
    }

    if (joinedEvents.has(eventId)) {
      return;
    }

    try {
      const response = await joinEvent(authToken, eventId);
      setJoinedEvents(new Set(response.joinedEvents.map((event) => event.id)));
      setEvents((currentEvents) =>
        currentEvents.map((event) => (event.id === response.event.id ? response.event : event)),
      );
      setSelectedEvent((currentEvent) =>
        currentEvent?.id === response.event.id ? response.event : currentEvent,
      );
      setDashboardRefreshKey((current) => current + 1);
    } catch (error) {
      setEventError(error instanceof Error ? error.message : "Nem sikerült csatlakozni a programhoz.");
    }
  };

  const handleAuthenticated = (token: string, user: User) => {
    storeToken(token);
    setAuthToken(token);
    setCurrentUser(user);
    setActiveView("dashboard");
  };

  const handleLogout = () => {
    clearStoredToken();
    setAuthToken("");
    setCurrentUser(null);
    setJoinedEvents(new Set());
    setActiveView("home");
  };

  const navigateHome = (targetId = "top") => {
    if (currentUser) {
      setActiveView("dashboard");
      window.setTimeout(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 0);
      return;
    }

    setActiveView("home");
    window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  };

  const navigatePartners = () => {
    setActiveView("partners");
    window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 0);
  };

  const scrollToPrograms = () => {
    document.getElementById("programok")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleProgramApproved = () => {
    void loadEvents();
    setDashboardRefreshKey((current) => current + 1);
  };

  const handleProgramCreated = () => {
    setDashboardRefreshKey((current) => current + 1);
  };

  const activeScreen = currentUser && activeView === "home" ? "dashboard" : activeView;

  return (
    <div className="min-h-screen text-pestikor-ink">
      <Header
        currentUser={currentUser}
        onLoginClick={() => setAuthMode("login")}
        onSignupClick={() => setAuthMode("signup")}
        onLogout={handleLogout}
        onHomeClick={navigateHome}
        onCreateClick={() => setActiveView("create")}
        onPartnersClick={navigatePartners}
        onProfileClick={() => setActiveView("profile")}
        onDashboardClick={() => setActiveView("dashboard")}
      />
      {activeScreen === "home" && (
        <main>
          <Hero
            filters={filters}
            onFilterChange={updateFilters}
            districts={districts}
            onSearchSubmit={scrollToPrograms}
            onLoginClick={() => setAuthMode("login")}
          />
          <FeaturedStrip events={featuredEvents} onOpenEvent={setSelectedEvent} />
          {eventError && (
            <div className="bg-pestikor-fog px-4 pb-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-7xl rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-700">
                {eventError}
              </div>
            </div>
          )}
          {isLoadingEvents && (
            <div className="bg-pestikor-fog px-4 pb-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-7xl rounded-2xl bg-white p-4 text-sm font-bold text-slate-600 shadow-card">
                Programok betöltése az adatbázisból...
              </div>
            </div>
          )}
          <EventList
            events={recommendedEvents}
            query={filters.query}
            joinedEvents={joinedEvents}
            onOpenEvent={setSelectedEvent}
            onJoinEvent={handleJoinEvent}
          />
          {circleError && (
            <div className="bg-white px-4 pb-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-7xl rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-700">
                {circleError}
              </div>
            </div>
          )}
          <GroupSection circles={circles} isLoading={isLoadingCircles} onOpenCircle={setSelectedCircle} />
          <BusinessSection onPartnersClick={navigatePartners} />
        </main>
      )}
      {activeScreen === "dashboard" && (
        <DashboardPage
          currentUser={currentUser}
          token={authToken}
          refreshKey={dashboardRefreshKey}
          onRequireAuth={() => setAuthMode("login")}
          onOpenCircle={setSelectedCircle}
          onOpenEvent={setSelectedEvent}
          onOpenProfile={() => setActiveView("profile")}
          onCreateProgram={() => setActiveView("create")}
        />
      )}
      {activeScreen === "create" && (
        <CreateEventForm
          currentUser={currentUser}
          token={authToken}
          onRequireAuth={() => setAuthMode("login")}
          onOpenProfile={() => setActiveView("profile")}
          onOpenPartners={navigatePartners}
          onCreated={handleProgramCreated}
        />
      )}
      {activeScreen === "partners" && <PartnersPage />}
      {activeScreen === "profile" && (
        <ProfilePage
          currentUser={currentUser}
          onRequireAuth={() => setAuthMode("login")}
          onBackToDashboard={() => setActiveView("dashboard")}
        />
      )}
      {activeScreen === "home" && (
        <AdminPanel
          key={adminRefreshKey}
          token={authToken}
          user={currentUser}
          onApproved={handleProgramApproved}
        />
      )}
      {activeScreen !== "dashboard" && (
        <Footer
          onCreateClick={() => setActiveView("create")}
          onHomeClick={navigateHome}
          onPartnersClick={navigatePartners}
        />
      )}
      <EventDetailModal
        event={selectedEvent}
        similarEvents={similarEvents}
        isJoined={selectedEvent ? joinedEvents.has(selectedEvent.id) : false}
        onClose={() => setSelectedEvent(null)}
        onJoin={handleJoinEvent}
        onOpenEvent={setSelectedEvent}
      />
      <CircleDetailModal
        circle={selectedCircle}
        token={authToken}
        currentUser={currentUser}
        onClose={() => setSelectedCircle(null)}
        onRequireAuth={() => setAuthMode("login")}
        onCirclesChanged={() => {
          void loadCircles();
          setDashboardRefreshKey((current) => current + 1);
        }}
        onEventsChanged={() => {
          void loadEvents();
          setDashboardRefreshKey((current) => current + 1);
        }}
      />
      {authMode && (
        <AuthModal
          mode={authMode}
          onModeChange={setAuthMode}
          onClose={() => setAuthMode(null)}
          onAuthenticated={handleAuthenticated}
        />
      )}
    </div>
  );
}

function FeaturedStrip({
  events: featuredEvents,
  onOpenEvent,
}: {
  events: EventItem[];
  onOpenEvent: (event: EventItem) => void;
}) {
  if (featuredEvents.length === 0) {
    return null;
  }

  return (
    <section className="bg-white pb-10 pt-2 sm:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-5">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-pestikor-ocean">
              Kiemelt programok
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-normal text-pestikor-ink sm:text-3xl">
              Most ezekre figyel a város
            </h2>
          </div>
          <span className="hidden rounded-full bg-pestikor-fog px-4 py-2 text-sm font-black text-pestikor-ink sm:inline-flex">
            5 kiemelt
          </span>
        </div>

        <div className="no-scrollbar -mx-4 mt-7 flex snap-x gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          {featuredEvents.map((event) => (
            <button
              key={event.id}
              type="button"
              className="group w-[78vw] max-w-xs shrink-0 snap-start overflow-hidden rounded-2xl bg-white text-left shadow-card transition hover:-translate-y-1 hover:shadow-lift sm:w-[300px]"
              onClick={() => onOpenEvent(event)}
            >
              <div className="relative aspect-[16/11] overflow-hidden">
                <img
                  src={event.imageUrl}
                  alt={event.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span
                  className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-black ${
                    event.kind === "Partnerprogram"
                      ? "bg-pestikor-sun text-pestikor-ink"
                      : "bg-white text-pestikor-ocean"
                  }`}
                >
                  {event.kind === "Partnerprogram" ? "Partnerprogram" : "Kiemelt"}
                </span>
              </div>
              <div className="p-4">
                <h3 className="line-clamp-2 text-base font-black leading-snug text-pestikor-ink">
                  {event.title}
                </h3>
                <p className="mt-2 text-sm font-bold text-pestikor-ocean">
                  {event.date.replaceAll("-", ". ")}. · {event.district}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default App;
