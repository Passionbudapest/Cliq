import { ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { approveEvent, fetchPendingEvents } from "../api";
import type { EventItem, User } from "../types";

interface AdminPanelProps {
  token: string;
  user: User | null;
  onApproved: () => void;
}

export function AdminPanel({ token, user, onApproved }: AdminPanelProps) {
  const [pendingEvents, setPendingEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (user?.role !== "admin") {
      return;
    }

    void loadPendingEvents();
  }, [user?.role]);

  if (user?.role !== "admin") {
    return null;
  }

  async function loadPendingEvents() {
    setIsLoading(true);
    setMessage("");

    try {
      const response = await fetchPendingEvents(token);
      setPendingEvents(response.events);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nem sikerült betölteni a függő programokat.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleApprove(eventId: number) {
    setMessage("");

    try {
      await approveEvent(token, eventId);
      setMessage("Program jóváhagyva.");
      await loadPendingEvents();
      onApproved();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nem sikerült jóváhagyni a programot.");
    }
  }

  return (
    <section id="admin" className="bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-pestikor-mint/30 bg-pestikor-fog p-5 shadow-card sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="flex items-center gap-2 text-sm font-black uppercase tracking-[0.2em] text-pestikor-ocean">
                <ShieldCheck size={18} aria-hidden="true" />
                Admin jóváhagyás
              </p>
              <h2 className="mt-2 text-2xl font-black text-pestikor-ink">Függőben lévő programok</h2>
              <p className="mt-2 text-sm font-semibold leading-6 text-slate-600">
                Az új programok csak admin jóváhagyás után jelennek meg a nyilvános programlistában.
              </p>
            </div>
            <button
              type="button"
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-black text-pestikor-ink"
              onClick={loadPendingEvents}
            >
              Frissítés
            </button>
          </div>

          {message && (
            <div className="mt-5 rounded-2xl bg-white p-4 text-sm font-bold text-pestikor-ocean">{message}</div>
          )}

          <div className="mt-6 grid gap-4">
            {isLoading ? (
              <div className="rounded-2xl bg-white p-5 text-sm font-bold text-slate-600">Betöltés...</div>
            ) : pendingEvents.length === 0 ? (
              <div className="rounded-2xl bg-white p-5 text-sm font-bold text-slate-600">
                Nincs jóváhagyásra váró program.
              </div>
            ) : (
              pendingEvents.map((event) => (
                <article key={event.id} className="rounded-2xl bg-white p-5 shadow-card">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <span className="rounded-full bg-pestikor-blush px-3 py-1 text-xs font-black text-pestikor-ink">
                        Jóváhagyásra vár
                      </span>
                      <h3 className="mt-3 text-lg font-black text-pestikor-ink">{event.title}</h3>
                      <p className="mt-1 text-sm font-semibold text-slate-600">
                        {event.date} · {event.time} · {event.district} · {event.kind}
                      </p>
                      <p className="mt-2 text-sm font-medium leading-6 text-slate-600">
                        Szervező: {event.organizer} ({event.organizerEmail})
                      </p>
                    </div>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center rounded-full bg-pestikor-ocean px-5 py-3 text-sm font-black text-white transition hover:bg-pestikor-ink"
                      onClick={() => handleApprove(event.id)}
                    >
                      Jóváhagyom
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
