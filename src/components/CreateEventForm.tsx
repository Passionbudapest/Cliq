import { Building2, CalendarPlus, CheckCircle2, Lock, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { createEvent } from "../api";
import { categories, districts } from "../data/mockData";
import type { EventKind, User } from "../types";

interface CreateEventFormProps {
  currentUser: User | null;
  token: string;
  onRequireAuth: () => void;
  onOpenProfile: () => void;
  onOpenPartners: () => void;
  onCreated: () => void;
}

const initialForm = {
  title: "",
  category: categories[0],
  date: "",
  time: "",
  location: "",
  district: districts[0],
  description: "",
  capacity: "20",
};

export function CreateEventForm({
  currentUser,
  token,
  onRequireAuth,
  onOpenProfile,
  onOpenPartners,
  onCreated,
}: CreateEventFormProps) {
  const [eventType, setEventType] = useState<"private" | "partner">("private");
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLoggedIn = Boolean(currentUser && token);
  const canCreatePartnerProgram = Boolean(currentUser?.accountType === "partner" || currentUser?.role === "admin");

  const updateField = (field: keyof typeof initialForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");

    if (!isLoggedIn) {
      onRequireAuth();
      return;
    }

    if (eventType === "partner" && !canCreatePartnerProgram) {
      setMessage("Partnerprogramot csak partneri fiókkal lehet beküldeni.");
      return;
    }

    setIsSubmitting(true);

    try {
      const kind: EventKind = eventType === "partner" ? "Partnerprogram" : "Magánprogram";
      await createEvent(token, {
        title: form.title,
        category: form.category,
        date: form.date,
        time: form.time,
        location: form.location,
        district: form.district,
        description: form.description,
        capacity: Number(form.capacity),
        kind,
      });
      setForm(initialForm);
      setEventType("private");
      setMessage("A program beküldve. Admin jóváhagyás után jelenik meg a programok között.");
      onCreated();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Nem sikerült beküldeni a programot.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="letrehozas" className="bg-pestikor-fog py-14">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.78fr_1.22fr] lg:px-8">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-pestikor-ocean">
            Program létrehozása
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-normal text-pestikor-ink">
            Küldj be új programot
          </h2>
          <p className="mt-4 text-base font-medium leading-7 text-slate-600">
            A beküldött program először jóváhagyásra vár. Admin ellenőrzés után jelenik meg a
            közösségi programlistában.
          </p>

          <div className="mt-6 grid gap-3">
            <div className="rounded-2xl bg-white p-5 shadow-card">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-pestikor-fog text-pestikor-ocean">
                  <UserRound size={20} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-black text-pestikor-ink">Felhasználói program</h3>
                  <p className="text-sm font-medium text-slate-500">
                    Ingyenes, közösségi programot minden belépett felhasználó beküldhet.
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-card">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-pestikor-blush text-pestikor-sun">
                  <Building2 size={20} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-black text-pestikor-ink">Partnerprogram</h3>
                  <p className="text-sm font-medium text-slate-500">
                    Partneri programot csak partner fiók vagy admin küldhet be.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <form className="rounded-2xl border border-white bg-white p-5 shadow-lift sm:p-6" onSubmit={handleSubmit}>
          {!isLoggedIn && (
            <div className="mb-5 rounded-2xl bg-pestikor-fog p-4 text-sm font-bold leading-6 text-pestikor-ink">
              <div className="flex items-start gap-3">
                <Lock className="mt-0.5 shrink-0 text-pestikor-ocean" size={20} aria-hidden="true" />
                <div>
                  Program beküldéséhez be kell jelentkezned.
                  <button
                    type="button"
                    className="mt-3 inline-flex rounded-full bg-pestikor-ink px-4 py-2 text-xs font-black text-white"
                    onClick={onRequireAuth}
                  >
                    Bejelentkezés / regisztráció
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <Field
              label="Program neve"
              placeholder="Például: Közös múzeumlátogatás"
              value={form.title}
              onChange={(value) => updateField("title", value)}
            />
            <label className="grid gap-2 text-sm font-black text-pestikor-ink">
              Kategória
              <select
                className="min-h-12 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700"
                value={form.category}
                onChange={(event) => updateField("category", event.target.value)}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
            <Field label="Dátum" type="date" value={form.date} onChange={(value) => updateField("date", value)} />
            <Field label="Időpont" type="time" value={form.time} onChange={(value) => updateField("time", value)} />
            <Field
              label="Helyszín"
              placeholder="Kávézó, park, klub vagy pontos cím"
              value={form.location}
              onChange={(value) => updateField("location", value)}
            />
            <label className="grid gap-2 text-sm font-black text-pestikor-ink">
              Kerület
              <select
                className="min-h-12 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700"
                value={form.district}
                onChange={(event) => updateField("district", event.target.value)}
              >
                {districts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </label>
            <Field
              label="Maximális létszám"
              type="number"
              placeholder="20"
              value={form.capacity}
              onChange={(value) => updateField("capacity", value)}
            />
            <div className="grid gap-2 text-sm font-black text-pestikor-ink">
              Program típusa
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3 text-sm font-bold">
                  <input
                    type="radio"
                    name="eventType"
                    value="private"
                    checked={eventType === "private"}
                    onChange={() => setEventType("private")}
                  />
                  Felhasználói program
                </label>
                <label
                  className={`flex items-center gap-3 rounded-xl border p-3 text-sm font-bold ${
                    canCreatePartnerProgram
                      ? "cursor-pointer border-slate-200"
                      : "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="eventType"
                    value="partner"
                    checked={eventType === "partner"}
                    disabled={!canCreatePartnerProgram}
                    onChange={() => setEventType("partner")}
                  />
                  Partnerprogram
                </label>
              </div>
            </div>
            <label className="grid gap-2 text-sm font-black text-pestikor-ink md:col-span-2">
              Leírás
              <textarea
                className="min-h-32 rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-700 placeholder:text-slate-400"
                placeholder="Írd le, kinek szól a program, mire lehet számítani, és hogyan érdemes készülni."
                value={form.description}
                onChange={(event) => updateField("description", event.target.value)}
              />
            </label>
          </div>

          <div
            className={`mt-5 rounded-2xl p-4 text-sm font-bold leading-6 ${
              eventType === "private"
                ? "bg-pestikor-fog text-pestikor-ocean"
                : "bg-pestikor-blush text-pestikor-ink"
            }`}
          >
            {eventType === "private" ? (
              "A felhasználói programok admin jóváhagyás után jelennek meg."
            ) : (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span>Partnerprogramok külön jelölést és kiemelt megjelenési lehetőséget kapnak.</span>
                <button
                  type="button"
                  className="inline-flex items-center justify-center rounded-full bg-pestikor-sun px-4 py-2 text-xs font-black text-pestikor-ink"
                  onClick={onOpenPartners}
                >
                  Partneri csomagok
                </button>
              </div>
            )}
          </div>

          {currentUser?.accountType !== "partner" && (
            <button
              type="button"
              className="mt-4 text-sm font-black text-pestikor-ocean"
              onClick={onOpenProfile}
            >
              Fióktípus megtekintése
            </button>
          )}

          {message && (
            <div className="mt-5 flex items-start gap-3 rounded-2xl bg-pestikor-fog p-4 text-sm font-bold text-pestikor-ocean">
              <CheckCircle2 className="mt-0.5 shrink-0" size={18} aria-hidden="true" />
              {message}
            </div>
          )}

          <button
            type="submit"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-pestikor-ink px-5 py-4 text-sm font-black text-white transition hover:bg-pestikor-ocean disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
          >
            <CalendarPlus size={18} aria-hidden="true" />
            {isSubmitting ? "Beküldés..." : "Beküldés jóváhagyásra"}
          </button>
        </form>
      </div>
    </section>
  );
}

function Field({
  label,
  placeholder,
  type = "text",
  value,
  onChange,
}: {
  label: string;
  placeholder?: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-2 text-sm font-black text-pestikor-ink">
      {label}
      <input
        className="min-h-12 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 placeholder:text-slate-400"
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
