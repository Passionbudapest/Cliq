import { AlertTriangle, CalendarDays, Mail, MapPin, Share2, Ticket, Users, X } from "lucide-react";
import type { ReactNode } from "react";
import type { EventItem } from "../types";

interface EventDetailModalProps {
  event: EventItem | null;
  similarEvents: EventItem[];
  isJoined: boolean;
  onClose: () => void;
  onJoin: (eventId: number) => void;
  onOpenEvent: (event: EventItem) => void;
}

export function EventDetailModal({
  event,
  similarEvents,
  isJoined,
  onClose,
  onJoin,
  onOpenEvent,
}: EventDetailModalProps) {
  if (!event) {
    return null;
  }

  const isPartner = event.kind === "Partnerprogram";

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-pestikor-ink/70 p-0 backdrop-blur-sm sm:place-items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-t-3xl bg-white shadow-lift sm:rounded-3xl">
        <div className="relative">
          <img src={event.imageUrl} alt={event.title} className="h-72 w-full object-cover" />
          <button
            type="button"
            className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white text-pestikor-ink shadow-card"
            aria-label="Részletek bezárása"
            onClick={onClose}
          >
            <X size={22} aria-hidden="true" />
          </button>
          <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-black ${
                isPartner ? "bg-pestikor-sun text-pestikor-ink" : "bg-white text-pestikor-ocean"
              }`}
            >
              {event.kind}
            </span>
            <span className="rounded-full bg-pestikor-ink/85 px-3 py-1 text-xs font-black text-white">
              {event.category}
            </span>
          </div>
        </div>

        <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[1.35fr_0.65fr]">
          <div>
            <h2 className="text-3xl font-black leading-tight text-pestikor-ink sm:text-4xl">
              {event.title}
            </h2>
            <p className="mt-4 text-base font-semibold leading-8 text-slate-600">{event.description}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <InfoPill icon={<CalendarDays size={18} />} text={`${event.date.replaceAll("-", ". ")}. · ${event.time}`} />
              <InfoPill icon={<MapPin size={18} />} text={`${event.location}, ${event.district}`} />
              <InfoPill icon={<Users size={18} />} text={`${event.attendees}/${event.capacity} résztvevő`} />
              <InfoPill icon={<Ticket size={18} />} text={`${event.priceType} · ${event.priceLabel}`} />
            </div>

            <div className="mt-6 rounded-2xl bg-pestikor-fog p-5">
              <p className="text-sm font-black uppercase tracking-[0.18em] text-pestikor-ocean">
                Szervező
              </p>
              <p className="mt-2 text-lg font-black text-pestikor-ink">{event.organizer}</p>
              {event.organizerEmail && (
                <p className="mt-2 flex items-center gap-2 text-sm font-bold text-slate-600">
                  <Mail size={16} aria-hidden="true" />
                  {event.organizerEmail}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                {event.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {!isPartner && (
              <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm font-bold leading-7 text-amber-950">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-1 shrink-0 text-amber-700" size={20} aria-hidden="true" />
                  <p>
                    Nem tudjuk ellenőrizni a program megfelelő szervezését, mert a szervező nem
                    áll partneri kapcsolatban velünk. Ilyenkor minden esetben a szervezőt kell
                    keresni a részletekért, változásokért vagy kérdésekért.
                  </p>
                </div>
              </div>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
              <button
                type="button"
                className={`inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-black transition ${
                  isJoined
                    ? "bg-pestikor-fog text-pestikor-ocean"
                    : "bg-pestikor-ocean text-white hover:bg-pestikor-ink"
                }`}
                onClick={() => onJoin(event.id)}
              >
                {isJoined ? "Csatlakoztál" : "Csatlakozom"}
              </button>
              <button
                type="button"
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 px-5 py-3 text-sm font-black text-pestikor-ink transition hover:border-pestikor-sun"
              >
                <Share2 size={18} aria-hidden="true" />
                Megosztás
              </button>
            </div>

            <div className="mt-5 rounded-2xl bg-pestikor-blush p-5">
              <h3 className="text-lg font-black text-pestikor-ink">Hasonló programok</h3>
              <div className="mt-4 grid gap-3">
                {similarEvents.map((similar) => (
                  <button
                    key={similar.id}
                    type="button"
                    className="rounded-xl bg-white p-3 text-left shadow-card transition hover:-translate-y-0.5"
                    onClick={() => onOpenEvent(similar)}
                  >
                    <span className="block text-sm font-black text-pestikor-ink">{similar.title}</span>
                    <span className="mt-1 block text-xs font-bold text-pestikor-ocean">
                      {similar.date.replaceAll("-", ". ")}. · {similar.district}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function InfoPill({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 text-sm font-bold text-slate-700 shadow-card">
      <span className="text-pestikor-ocean">{icon}</span>
      {text}
    </div>
  );
}
