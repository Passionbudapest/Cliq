import { ArrowRight, Sparkles } from "lucide-react";
import type { EventItem } from "../types";
import { EventCard } from "./EventCard";

interface EventListProps {
  events: EventItem[];
  query: string;
  joinedEvents: Set<number>;
  onOpenEvent: (event: EventItem) => void;
  onJoinEvent: (eventId: number) => void;
}

export function EventList({ events, query, joinedEvents, onOpenEvent, onJoinEvent }: EventListProps) {
  const hasQuery = query.trim().length > 0;

  return (
    <section id="programok" className="bg-pestikor-fog py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-5">
          <div>
            <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-pestikor-ocean">
              <Sparkles size={16} aria-hidden="true" />
              {hasQuery ? "Keresési találatok" : "Programajánló"}
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-normal text-pestikor-ink sm:text-3xl">
              {hasQuery ? "Legrelevánsabb programok" : "Neked válogatott programok"}
            </h2>
            {hasQuery && (
              <p className="mt-2 text-sm font-semibold leading-6 text-slate-600">
                Találatok erre: <span className="text-pestikor-ink">{query.trim()}</span>
              </p>
            )}
          </div>
          <span className="hidden rounded-full bg-white px-4 py-2 text-sm font-black text-pestikor-ink shadow-card sm:inline-flex">
            {events.length} {hasQuery ? "találat" : "ajánlat"}
          </span>
        </div>

        {events.length > 0 ? (
          <>
            <div className="no-scrollbar -mx-4 mt-7 flex snap-x gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
              {events.map((event) => (
                <div key={event.id} className="w-[82vw] max-w-sm shrink-0 snap-start md:w-[350px]">
                  <EventCard
                    event={event}
                    isJoined={joinedEvents.has(event.id)}
                    onOpen={onOpenEvent}
                    onJoin={onJoinEvent}
                  />
                </div>
              ))}
            </div>

            <div className="mt-4 flex justify-center">
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-black text-pestikor-ink shadow-card transition hover:-translate-y-0.5 hover:border-pestikor-mint hover:text-pestikor-ocean"
              >
                Továbbiak
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-card">
            <h3 className="text-xl font-black text-pestikor-ink">Nincs találat erre a keresésre</h3>
            <p className="mt-2 text-sm font-medium text-slate-500">
              Próbálj meg másik kulcsszót vagy töröld a keresést.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
