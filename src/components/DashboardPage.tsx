import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  CircleUserRound,
  Clock3,
  Inbox,
  LayoutDashboard,
  LogIn,
  MessageCircle,
  Plus,
  Settings2,
  ShieldCheck,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { approveEvent, fetchDashboard } from "../api";
import type { CircleItem, DashboardData, EventItem, User } from "../types";

type DashboardTab = "overview" | "circles" | "programs" | "joined" | "messages" | "profile" | "admin";

interface DashboardPageProps {
  currentUser: User | null;
  token: string;
  refreshKey: number;
  onRequireAuth: () => void;
  onOpenCircle: (circle: CircleItem) => void;
  onOpenEvent: (event: EventItem) => void;
  onOpenProfile: () => void;
  onCreateProgram: () => void;
}

const baseMenuItems: Array<{ id: DashboardTab; label: string; icon: LucideIcon }> = [
  { id: "overview", label: "Áttekintés", icon: LayoutDashboard },
  { id: "circles", label: "Köreim", icon: UsersRound },
  { id: "programs", label: "Programjaim", icon: CalendarClock },
  { id: "joined", label: "Jelentkezéseim", icon: CalendarCheck },
  { id: "messages", label: "Beszélgetések", icon: MessageCircle },
  { id: "profile", label: "Profil", icon: CircleUserRound },
];

export function DashboardPage({
  currentUser,
  token,
  refreshKey,
  onRequireAuth,
  onOpenCircle,
  onOpenEvent,
  onOpenProfile,
  onCreateProgram,
}: DashboardPageProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const showAdminTab = Boolean(currentUser?.role === "admin" || dashboard?.adminCircles.length);
  const menuItems = showAdminTab
    ? [...baseMenuItems, { id: "admin" as const, label: "Admin eszközök", icon: ShieldCheck }]
    : baseMenuItems;

  async function loadDashboard() {
    if (!currentUser || !token) {
      setDashboard(null);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetchDashboard(token);
      setDashboard(response);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Nem sikerült betölteni az irányítópultot.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, token, refreshKey]);

  const { upcomingJoined, pastJoined, approvedPrograms, pastPrograms, pendingPrograms } = useMemo(() => {
    const data = dashboard;
    const joined = data?.joinedEvents ?? [];
    const programs = data?.myPrograms ?? [];

    return {
      upcomingJoined: joined.filter((event) => !isPastEvent(event)),
      pastJoined: joined.filter(isPastEvent),
      approvedPrograms: programs.filter((event) => event.status === "approved" && !isPastEvent(event)),
      pastPrograms: programs.filter((event) => event.status === "approved" && isPastEvent(event)),
      pendingPrograms: programs.filter((event) => event.status === "pending"),
    };
  }, [dashboard]);

  if (!currentUser) {
    return (
      <main className="bg-pestikor-fog py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-white p-8 text-center shadow-card">
            <LogIn className="mx-auto text-pestikor-ocean" size={44} aria-hidden="true" />
            <h1 className="mt-4 text-3xl font-black text-pestikor-ink">Cliq fiók</h1>
            <p className="mt-3 text-sm font-semibold leading-6 text-slate-600">
              Az irányítópult használatához jelentkezz be. Itt látod majd a köreidet, programjaidat és jelentkezéseidet.
            </p>
            <button
              type="button"
              className="mt-6 rounded-full bg-pestikor-ink px-6 py-3 text-sm font-black text-white transition hover:bg-pestikor-ocean"
              onClick={onRequireAuth}
            >
              Bejelentkezés
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-76px)] bg-pestikor-fog py-5 sm:py-8">
      <div className="mx-auto grid max-w-7xl gap-5 px-4 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-8">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-white bg-white p-4 shadow-card">
            <ProfileMini user={currentUser} />
            <nav className="mt-5 grid gap-1">
              {menuItems.map((item) => (
                <MenuButton
                  key={item.id}
                  item={item}
                  isActive={activeTab === item.id}
                  onClick={() => setActiveTab(item.id)}
                />
              ))}
            </nav>
          </div>
        </aside>

        <section className="min-w-0">
          <div className="lg:hidden">
            <ProfileMini user={currentUser} compact />
            <div className="no-scrollbar sticky top-[73px] z-20 -mx-4 mt-4 flex gap-2 overflow-x-auto border-y border-slate-100 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-black transition ${
                      activeTab === item.id
                        ? "bg-pestikor-ink text-white"
                        : "bg-pestikor-fog text-slate-700"
                    }`}
                    onClick={() => setActiveTab(item.id)}
                  >
                    <Icon size={17} aria-hidden="true" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-card sm:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-pestikor-ocean">
                  Cliq irányítópult
                </p>
                <h1 className="mt-2 text-3xl font-black tracking-normal text-pestikor-ink sm:text-4xl">
                  Szia, {firstName(currentUser.name)}
                </h1>
                <p className="mt-2 max-w-2xl text-sm font-semibold leading-6 text-slate-600">
                  Itt látod a saját köreidet, programjaidat, jelentkezéseidet és a közösségi aktivitásokat.
                </p>
              </div>
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-pestikor-ink px-5 py-3 text-sm font-black text-white transition hover:bg-pestikor-ocean"
                onClick={onCreateProgram}
              >
                <Plus size={18} aria-hidden="true" />
                Program létrehozása
              </button>
            </div>

            {error && (
              <div className="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-700">{error}</div>
            )}
            {isLoading && (
              <div className="mt-5 rounded-2xl bg-pestikor-fog p-4 text-sm font-bold text-slate-600">
                Irányítópult betöltése...
              </div>
            )}
          </div>

          <div className="mt-5">
            {activeTab === "overview" && (
              <OverviewTab
                dashboard={dashboard}
                upcomingJoined={upcomingJoined}
                pendingPrograms={pendingPrograms}
                onOpenCircle={onOpenCircle}
                onOpenEvent={onOpenEvent}
              />
            )}
            {activeTab === "circles" && (
              <CirclesTab dashboard={dashboard} onOpenCircle={onOpenCircle} />
            )}
            {activeTab === "programs" && (
              <ProgramsTab
                approvedPrograms={approvedPrograms}
                pendingPrograms={pendingPrograms}
                pastPrograms={pastPrograms}
                adminCircles={dashboard?.adminCircles ?? []}
                onOpenEvent={onOpenEvent}
                onOpenCircle={onOpenCircle}
              />
            )}
            {activeTab === "joined" && (
              <JoinedTab
                upcomingJoined={upcomingJoined}
                pastJoined={pastJoined}
                onOpenEvent={onOpenEvent}
              />
            )}
            {activeTab === "messages" && (
              <MessagesTab dashboard={dashboard} onOpenCircle={onOpenCircle} />
            )}
            {activeTab === "profile" && (
              <ProfileTab user={currentUser} onOpenProfile={onOpenProfile} />
            )}
            {activeTab === "admin" && showAdminTab && (
              <AdminToolsTab
                dashboard={dashboard}
                pendingPrograms={dashboard?.pendingPrograms ?? []}
                token={token}
                onApproved={loadDashboard}
                onOpenCircle={onOpenCircle}
                onOpenEvent={onOpenEvent}
              />
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function OverviewTab({
  dashboard,
  upcomingJoined,
  pendingPrograms,
  onOpenCircle,
  onOpenEvent,
}: {
  dashboard: DashboardData | null;
  upcomingJoined: EventItem[];
  pendingPrograms: EventItem[];
  onOpenCircle: (circle: CircleItem) => void;
  onOpenEvent: (event: EventItem) => void;
}) {
  return (
    <div className="grid gap-5">
      <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <Panel title="Következő jelentkezéseim" icon={CalendarCheck}>
          <EventRows events={upcomingJoined.slice(0, 3)} emptyText="Még nincs aktív jelentkezésed." onOpenEvent={onOpenEvent} />
        </Panel>
        <Panel title="Közösségi aktivitás" icon={MessageCircle}>
          <div className="grid gap-3">
            {(dashboard?.recentMessages ?? []).slice(0, 4).map((message) => (
              <div key={message.id} className="rounded-2xl bg-pestikor-fog p-4">
                <p className="text-sm font-black text-pestikor-ink">{message.circleName}</p>
                <p className="mt-1 line-clamp-2 text-sm font-semibold leading-6 text-slate-600">
                  {message.authorName}: {message.body}
                </p>
              </div>
            ))}
            {!dashboard?.recentMessages.length && <EmptyState text="A köreid beszélgetései itt jelennek meg." />}
          </div>
        </Panel>
      </div>

      {pendingPrograms.length > 0 && (
        <Panel title="Jóváhagyásra váró programok" icon={Clock3}>
          <EventRows events={pendingPrograms.slice(0, 3)} emptyText="" onOpenEvent={onOpenEvent} />
        </Panel>
      )}

      <Panel title="Köreim gyorsnézet" icon={UsersRound}>
        <div className="grid gap-3 md:grid-cols-2">
          {(dashboard?.myCircles ?? []).slice(0, 4).map((circle) => (
            <CircleRow key={circle.id} circle={circle} onOpenCircle={onOpenCircle} />
          ))}
          {!dashboard?.myCircles.length && <EmptyState text="Csatlakozz körökhöz, és itt látni fogod őket." />}
        </div>
      </Panel>
    </div>
  );
}

function CirclesTab({
  dashboard,
  onOpenCircle,
}: {
  dashboard: DashboardData | null;
  onOpenCircle: (circle: CircleItem) => void;
}) {
  return (
    <Panel title="Köreim" icon={UsersRound}>
      <div className="grid gap-4 md:grid-cols-2">
        {(dashboard?.myCircles ?? []).map((circle) => (
          <CircleCard key={circle.id} circle={circle} onOpenCircle={onOpenCircle} />
        ))}
        {!dashboard?.myCircles.length && (
          <EmptyState text="Még nem vagy tag egy körben sem. A publikus körök között tudsz csatlakozni." />
        )}
      </div>
    </Panel>
  );
}

function ProgramsTab({
  approvedPrograms,
  pendingPrograms,
  pastPrograms,
  adminCircles,
  onOpenEvent,
  onOpenCircle,
}: {
  approvedPrograms: EventItem[];
  pendingPrograms: EventItem[];
  pastPrograms: EventItem[];
  adminCircles: CircleItem[];
  onOpenEvent: (event: EventItem) => void;
  onOpenCircle: (circle: CircleItem) => void;
}) {
  return (
    <div className="grid gap-5">
      <Panel title="Aktív programjaim" icon={CalendarCheck}>
        <EventRows events={approvedPrograms} emptyText="Nincs még jóváhagyott saját programod." onOpenEvent={onOpenEvent} />
      </Panel>
      <Panel title="Függőben lévő programok" icon={Clock3}>
        <EventRows events={pendingPrograms} emptyText="Most nincs jóváhagyásra váró saját programod." onOpenEvent={onOpenEvent} />
      </Panel>
      <Panel title="Korábbi programok" icon={Inbox}>
        <EventRows events={pastPrograms} emptyText="A lezárt saját programok itt jelennek meg." onOpenEvent={onOpenEvent} />
      </Panel>
      <Panel title="Köradmin programindítás" icon={ShieldCheck}>
        <div className="grid gap-3 md:grid-cols-2">
          {adminCircles.map((circle) => (
            <CircleRow key={circle.id} circle={circle} onOpenCircle={onOpenCircle} actionLabel="Program létrehozása" />
          ))}
          {adminCircles.length === 0 && (
            <EmptyState text="Körön belüli programot akkor tudsz indítani, ha admin vagy egy körben." />
          )}
        </div>
      </Panel>
    </div>
  );
}

function JoinedTab({
  upcomingJoined,
  pastJoined,
  onOpenEvent,
}: {
  upcomingJoined: EventItem[];
  pastJoined: EventItem[];
  onOpenEvent: (event: EventItem) => void;
}) {
  return (
    <div className="grid gap-5">
      <Panel title="Közelgő jelentkezéseim" icon={CalendarCheck}>
        <EventRows events={upcomingJoined} emptyText="Még nem csatlakoztál közelgő programhoz." onOpenEvent={onOpenEvent} />
      </Panel>
      <Panel title="Korábbi jelentkezések" icon={Inbox}>
        <EventRows events={pastJoined} emptyText="A korábbi programjaid itt gyűlnek majd." onOpenEvent={onOpenEvent} />
      </Panel>
    </div>
  );
}

function MessagesTab({
  dashboard,
  onOpenCircle,
}: {
  dashboard: DashboardData | null;
  onOpenCircle: (circle: CircleItem) => void;
}) {
  const circlesById = new Map((dashboard?.myCircles ?? []).map((circle) => [circle.id, circle]));

  return (
    <Panel title="Beszélgetések" icon={MessageCircle}>
      <div className="grid gap-3">
        {(dashboard?.recentMessages ?? []).map((message) => {
          const circle = circlesById.get(message.circleId);
          return (
            <button
              key={message.id}
              type="button"
              className="rounded-2xl bg-pestikor-fog p-4 text-left transition hover:bg-white hover:shadow-card"
              onClick={() => circle && onOpenCircle(circle)}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-black text-pestikor-ink">{message.circleName}</span>
                <span className="text-xs font-bold text-slate-400">{formatShortDate(message.createdAt)}</span>
              </div>
              <p className="mt-2 text-sm font-semibold leading-6 text-slate-600">
                {message.authorName}: {message.body}
              </p>
            </button>
          );
        })}
        {!dashboard?.recentMessages.length && <EmptyState text="A köreid friss beszélgetései itt lesznek elérhetők." />}
      </div>
    </Panel>
  );
}

function ProfileTab({ user, onOpenProfile }: { user: User; onOpenProfile: () => void }) {
  return (
    <Panel title="Profil" icon={UserRound}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-pestikor-fog p-5">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-pestikor-ocean">Fiók</p>
          <h3 className="mt-2 text-xl font-black text-pestikor-ink">{user.name}</h3>
          <p className="mt-1 text-sm font-semibold text-slate-600">{user.email}</p>
        </div>
        <div className="rounded-2xl bg-pestikor-blush p-5">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-pestikor-ocean">Szerep</p>
          <h3 className="mt-2 text-xl font-black text-pestikor-ink">
            {accountTypeLabel(user)}
          </h3>
          <p className="mt-1 text-sm font-semibold leading-6 text-slate-600">
            A fióktípust a Cliq kezeli. Partner státuszt partneri egyeztetés után kap egy fiók.
          </p>
        </div>
      </div>
      <button
        type="button"
        className="mt-5 inline-flex items-center gap-2 rounded-full bg-pestikor-ink px-5 py-3 text-sm font-black text-white transition hover:bg-pestikor-ocean"
        onClick={onOpenProfile}
      >
        Profil beállításai
        <ArrowRight size={18} aria-hidden="true" />
      </button>
    </Panel>
  );
}

function AdminToolsTab({
  dashboard,
  pendingPrograms,
  token,
  onApproved,
  onOpenCircle,
  onOpenEvent,
}: {
  dashboard: DashboardData | null;
  pendingPrograms: EventItem[];
  token: string;
  onApproved: () => Promise<void>;
  onOpenCircle: (circle: CircleItem) => void;
  onOpenEvent: (event: EventItem) => void;
}) {
  const [message, setMessage] = useState("");
  const [approvingId, setApprovingId] = useState<number | null>(null);

  async function handleApprove(eventId: number) {
    setMessage("");
    setApprovingId(eventId);

    try {
      await approveEvent(token, eventId);
      setMessage("Program jóváhagyva.");
      await onApproved();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nem sikerült jóváhagyni a programot.");
    } finally {
      setApprovingId(null);
    }
  }

  return (
    <div className="grid gap-5">
      <Panel title="Admin jogosultságú köreim" icon={ShieldCheck}>
        <div className="grid gap-3 md:grid-cols-2">
          {(dashboard?.adminCircles ?? []).map((circle) => (
            <CircleRow key={circle.id} circle={circle} onOpenCircle={onOpenCircle} actionLabel="Kör kezelése" />
          ))}
          {!dashboard?.adminCircles.length && <EmptyState text="Nincs köradmin jogosultságod." />}
        </div>
      </Panel>
      <Panel title="Jóváhagyásra váró programok" icon={Settings2}>
        {message && (
          <div className="mb-4 rounded-2xl bg-pestikor-fog p-4 text-sm font-black text-pestikor-ocean">
            {message}
          </div>
        )}
        {pendingPrograms.length === 0 ? (
          <EmptyState text="Nincs függőben lévő program." />
        ) : (
          <div className="grid gap-3">
            {pendingPrograms.map((event) => (
              <div key={event.id} className="rounded-2xl bg-pestikor-fog p-4">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <button type="button" className="text-left" onClick={() => onOpenEvent(event)}>
                    <span className="block text-sm font-black text-pestikor-ink">{event.title}</span>
                    <span className="mt-1 block text-sm font-semibold text-slate-600">
                      {formatEventDate(event)} · {event.district} · {event.kind}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="inline-flex items-center justify-center rounded-full bg-pestikor-ocean px-5 py-3 text-sm font-black text-white transition hover:bg-pestikor-ink disabled:opacity-60"
                    onClick={() => handleApprove(event.id)}
                    disabled={approvingId === event.id}
                  >
                    {approvingId === event.id ? "Jóváhagyás..." : "Jóváhagyom"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}

function ProfileMini({ user, compact = false }: { user: User; compact?: boolean }) {
  return (
    <div className={`rounded-2xl bg-white ${compact ? "p-4 shadow-card" : "p-3"}`}>
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-pestikor-ink text-lg font-black text-white">
          {user.name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-black text-pestikor-ink">{user.name}</p>
          <p className="truncate text-xs font-bold text-slate-500">
            {accountTypeLabel(user)}
          </p>
        </div>
      </div>
    </div>
  );
}

function MenuButton({
  item,
  isActive,
  onClick,
}: {
  item: { id: DashboardTab; label: string; icon: LucideIcon };
  isActive: boolean;
  onClick: () => void;
}) {
  const Icon = item.icon;

  return (
    <button
      type="button"
      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-black transition ${
        isActive ? "bg-pestikor-ink text-white" : "text-slate-700 hover:bg-pestikor-fog hover:text-pestikor-ocean"
      }`}
      onClick={onClick}
    >
      <Icon size={18} aria-hidden="true" />
      {item.label}
    </button>
  );
}

function Panel({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-card sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-pestikor-fog text-pestikor-ocean">
          <Icon size={20} aria-hidden="true" />
        </span>
        <h2 className="text-xl font-black text-pestikor-ink">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function EventRows({
  events,
  emptyText,
  onOpenEvent,
}: {
  events: EventItem[];
  emptyText: string;
  onOpenEvent: (event: EventItem) => void;
}) {
  if (events.length === 0) {
    return <EmptyState text={emptyText} />;
  }

  return (
    <div className="grid gap-3">
      {events.map((event) => (
        <button
          key={event.id}
          type="button"
          className="grid gap-3 rounded-2xl bg-pestikor-fog p-4 text-left transition hover:bg-white hover:shadow-card sm:grid-cols-[72px_1fr_auto] sm:items-center"
          onClick={() => onOpenEvent(event)}
        >
          <img src={event.imageUrl} alt="" className="h-16 w-16 rounded-2xl object-cover" />
          <span className="min-w-0">
            <span className="block text-sm font-black text-pestikor-ink">{event.title}</span>
            <span className="mt-1 block text-sm font-semibold text-slate-600">
              {formatEventDate(event)} · {event.district}
            </span>
          </span>
          <span className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-black ${statusClass(event)}`}>
            {statusLabel(event)}
          </span>
        </button>
      ))}
    </div>
  );
}

function CircleCard({ circle, onOpenCircle }: { circle: CircleItem; onOpenCircle: (circle: CircleItem) => void }) {
  return (
    <article className="overflow-hidden rounded-2xl bg-pestikor-fog">
      <img src={circle.imageUrl} alt="" className="h-36 w-full object-cover" />
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-black ${circle.accent}`}>
              {circle.category}
            </span>
            <h3 className="mt-3 text-lg font-black text-pestikor-ink">{circle.name}</h3>
          </div>
          {"currentUserRole" in circle && (
            <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-pestikor-ocean">
              {roleLabel(String(circle.currentUserRole))}
            </span>
          )}
        </div>
        <p className="mt-2 line-clamp-2 text-sm font-semibold leading-6 text-slate-600">{circle.description}</p>
        <CapacityBar value={circle.memberCount} max={circle.memberLimit} />
        <button
          type="button"
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-pestikor-ink px-4 py-3 text-sm font-black text-white transition hover:bg-pestikor-ocean"
          onClick={() => onOpenCircle(circle)}
        >
          Kör megnyitása
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

function CircleRow({
  circle,
  onOpenCircle,
  actionLabel = "Megnyitás",
}: {
  circle: CircleItem;
  onOpenCircle: (circle: CircleItem) => void;
  actionLabel?: string;
}) {
  return (
    <button
      type="button"
      className="rounded-2xl bg-pestikor-fog p-4 text-left transition hover:bg-white hover:shadow-card"
      onClick={() => onOpenCircle(circle)}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-black text-pestikor-ink">{circle.name}</p>
          <p className="mt-1 text-xs font-bold text-slate-500">
            {circle.memberCount}/{circle.memberLimit} tag · {circle.category}
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-black text-pestikor-ocean">
          {actionLabel}
          <ArrowRight size={14} aria-hidden="true" />
        </span>
      </div>
      <CapacityBar value={circle.memberCount} max={circle.memberLimit} compact />
    </button>
  );
}

function CapacityBar({ value, max, compact = false }: { value: number; max: number; compact?: boolean }) {
  const percent = Math.min(100, Math.round((value / Math.max(max, 1)) * 100));

  return (
    <div className={compact ? "mt-3" : "mt-4"}>
      <div className="h-2 overflow-hidden rounded-full bg-white">
        <div className="h-full rounded-full bg-pestikor-mint" style={{ width: `${percent}%` }} />
      </div>
      {!compact && (
        <p className="mt-2 text-xs font-black text-slate-500">
          {value}/{max} tag
        </p>
      )}
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-pestikor-fog p-5 text-sm font-bold leading-6 text-slate-500">
      {text}
    </div>
  );
}

function isPastEvent(event: EventItem) {
  return new Date(`${event.date}T${event.time}`).getTime() < Date.now();
}

function formatEventDate(event: EventItem) {
  return `${event.date.replaceAll("-", ". ")}. · ${event.time}`;
}

function formatShortDate(value: string) {
  return new Date(value).toLocaleString("hu-HU", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusLabel(event: EventItem) {
  if (event.status === "pending") return "Jóváhagyásra vár";
  if (isPastEvent(event)) return "Korábbi";
  return event.kind === "Partnerprogram" ? "Partnerprogram" : "Aktív";
}

function statusClass(event: EventItem) {
  if (event.status === "pending") return "bg-amber-100 text-amber-800";
  if (isPastEvent(event)) return "bg-slate-200 text-slate-700";
  if (event.kind === "Partnerprogram") return "bg-pestikor-sun text-pestikor-ink";
  return "bg-white text-pestikor-ocean";
}

function roleLabel(role: string) {
  if (role === "owner") return "Tulajdonos";
  if (role === "admin" || role === "site_admin") return "Admin";
  return "Tag";
}

function firstName(name: string) {
  return name.split(" ")[0] || name;
}

function accountTypeLabel(user: User) {
  return user.accountType === "partner" ? "Partner" : "Felhasználó";
}
