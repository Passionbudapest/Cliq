import { CalendarDays, MapPin, Ticket, Users } from "lucide-react";
import type { EventItem } from "../types";

interface EventCardProps {
  event: EventItem;
  isJoined: boolean;
  onOpen: (event: EventItem) => void;
  onJoin: (eventId: number) => void;
}

export function EventCard({ event, isJoined, onOpen, onJoin }: EventCardProps) {
  const isPartner = event.kind === "Partnerprogram";

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={event.imageUrl}
          alt={event.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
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

      <div className="p-5">
        <div className="flex items-center gap-2 text-sm font-bold text-pestikor-ocean">
          <CalendarDays size={17} aria-hidden="true" />
          {event.date.replaceAll("-", ". ")}. · {event.time}
        </div>
        <h3 className="mt-3 text-xl font-black leading-snug text-pestikor-ink">{event.title}</h3>
        <div className="mt-4 grid gap-2 text-sm font-semibold text-slate-600">
          <span className="flex items-center gap-2">
            <MapPin size={17} aria-hidden="true" />
            {event.location}, {event.district}
          </span>
          <span className="flex items-center gap-2">
            <Users size={17} aria-hidden="true" />
            {event.attendees}/{event.capacity} résztvevő
          </span>
          <span className="flex items-center gap-2">
            <Ticket size={17} aria-hidden="true" />
            {event.priceType} · {event.priceLabel}
          </span>
        </div>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            className="inline-flex flex-1 items-center justify-center rounded-full bg-pestikor-ocean px-4 py-3 text-sm font-black text-white transition hover:bg-pestikor-ink"
            onClick={() => onOpen(event)}
          >
            Megnézem
          </button>
          <button
            type="button"
            className={`inline-flex flex-1 items-center justify-center rounded-full border px-4 py-3 text-sm font-black transition ${
              isJoined
                ? "border-pestikor-mint bg-pestikor-fog text-pestikor-ocean"
                : "border-slate-200 text-pestikor-ink hover:border-pestikor-sun"
            }`}
            onClick={() => onJoin(event.id)}
          >
            {isJoined ? "Csatlakoztál" : "Csatlakozom"}
          </button>
        </div>
      </div>
    </article>
  );
}
