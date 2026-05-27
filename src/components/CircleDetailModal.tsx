import {
  AlertCircle,
  CalendarPlus,
  ImagePlus,
  MessageCircle,
  Send,
  SlidersHorizontal,
  ShieldCheck,
  Trash2,
  UserPlus,
  UsersRound,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import {
  addCircleAdmin,
  createCircleEvent,
  fetchCircleDetails,
  joinCircle,
  removeCircleMember,
  sendCircleMessage,
  updateCircleCover,
  updateCircleCriteria,
} from "../api";
import type { CircleCriteriaPayload, CircleDetails, CircleItem, CreateCircleEventPayload, CircleMember, User } from "../types";

interface CircleDetailModalProps {
  circle: CircleItem | null;
  token: string;
  currentUser: User | null;
  onClose: () => void;
  onRequireAuth: () => void;
  onCirclesChanged: () => void;
  onEventsChanged: () => void;
}

const emptyEventForm: CreateCircleEventPayload = {
  title: "",
  date: "",
  time: "",
  location: "",
  district: "",
  description: "",
  capacity: 10,
};

const emptyCriteriaForm: CircleCriteriaPayload = {
  minAge: null,
  maxAge: null,
  gender: "Bárki",
  memberLimit: 20,
};

export function CircleDetailModal({
  circle,
  token,
  currentUser,
  onClose,
  onRequireAuth,
  onCirclesChanged,
  onEventsChanged,
}: CircleDetailModalProps) {
  const [details, setDetails] = useState<CircleDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [joinAge, setJoinAge] = useState("");
  const [joinGender, setJoinGender] = useState("Nem számít");
  const [message, setMessage] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [eventForm, setEventForm] = useState<CreateCircleEventPayload>(emptyEventForm);
  const [criteriaForm, setCriteriaForm] = useState<CircleCriteriaPayload>(emptyCriteriaForm);
  const [success, setSuccess] = useState("");

  const activeCircle = details?.circle ?? circle;
  const role = details?.currentUserRole ?? null;
  const isMember = Boolean(role);
  const isCircleAdmin = role === "owner" || role === "admin" || role === "site_admin";

  async function refreshDetails() {
    if (!circle) {
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetchCircleDetails(circle.id, token || undefined);
      setDetails(response);
      setCoverUrl(response.circle.imageUrl);
      setEventForm((current) => ({ ...current, district: response.circle.district }));
      setCriteriaForm({
        minAge: response.circle.criteria.minAge,
        maxAge: response.circle.criteria.maxAge,
        gender: response.circle.criteria.gender,
        memberLimit: response.circle.memberLimit,
      });
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Nem sikerült betölteni a kör adatait.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    setDetails(null);
    setSuccess("");
    setError("");
    setJoinAge("");
    setJoinGender("Nem számít");
    setMessage("");
    setAdminEmail("");
    setCoverUrl(circle?.imageUrl ?? "");
    setEventForm(emptyEventForm);
    setCriteriaForm(emptyCriteriaForm);
    void refreshDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [circle?.id, token]);

  if (!circle || !activeCircle) {
    return null;
  }

  const criteriaText = [
    activeCircle.criteria.minAge ? `${activeCircle.criteria.minAge}+ év` : "",
    activeCircle.criteria.maxAge ? `max. ${activeCircle.criteria.maxAge} év` : "",
    activeCircle.criteria.gender !== "Bárki" ? activeCircle.criteria.gender : "bárki csatlakozhat",
  ]
    .filter(Boolean)
    .join(", ");

  const canRemoveMember = (member: CircleMember) => {
    if (!isCircleAdmin || member.role === "owner" || member.userId === currentUser?.id) {
      return false;
    }

    if (member.role === "admin" && role !== "owner" && role !== "site_admin") {
      return false;
    }

    return true;
  };

  const handleJoin = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!currentUser || !token) {
      onRequireAuth();
      return;
    }

    try {
      const response = await joinCircle(token, activeCircle.id, {
        age: Number(joinAge),
        gender: joinGender,
      });
      setDetails(response);
      setSuccess("Csatlakoztál a körhöz.");
      onCirclesChanged();
    } catch (joinError) {
      setError(joinError instanceof Error ? joinError.message : "Nem sikerült csatlakozni.");
    }
  };

  const handleSendMessage = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!token) {
      onRequireAuth();
      return;
    }

    try {
      const response = await sendCircleMessage(token, activeCircle.id, message);
      setDetails(response);
      setMessage("");
    } catch (messageError) {
      setError(messageError instanceof Error ? messageError.message : "Nem sikerült elküldeni az üzenetet.");
    }
  };

  const handleAddAdmin = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!token) {
      onRequireAuth();
      return;
    }

    try {
      const response = await addCircleAdmin(token, activeCircle.id, adminEmail);
      setDetails(response);
      setAdminEmail("");
      setSuccess("Az új admin hozzáadva a körhöz.");
      onCirclesChanged();
    } catch (adminError) {
      setError(adminError instanceof Error ? adminError.message : "Nem sikerült admint hozzáadni.");
    }
  };

  const handleUpdateCriteria = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!token) {
      onRequireAuth();
      return;
    }

    try {
      const response = await updateCircleCriteria(token, activeCircle.id, criteriaForm);
      setDetails(response);
      setSuccess("A kör kritériumai frissültek.");
      onCirclesChanged();
    } catch (criteriaError) {
      setError(criteriaError instanceof Error ? criteriaError.message : "Nem sikerült frissíteni a kritériumokat.");
    }
  };

  const handleUpdateCover = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!token) {
      onRequireAuth();
      return;
    }

    try {
      const response = await updateCircleCover(token, activeCircle.id, coverUrl);
      setDetails(response);
      setCoverUrl(response.circle.imageUrl);
      setSuccess("A kör borítóképe frissült.");
      onCirclesChanged();
    } catch (coverError) {
      setError(coverError instanceof Error ? coverError.message : "Nem sikerült frissíteni a borítóképet.");
    }
  };

  const handleRemoveMember = async (member: CircleMember) => {
    setError("");
    setSuccess("");

    if (!token) {
      onRequireAuth();
      return;
    }

    const confirmed = window.confirm(
      `Biztosan eltávolítod ${member.displayName} tagot a körből? Ezt a műveletet csak megerősítés után hajtjuk végre.`,
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await removeCircleMember(token, activeCircle.id, member.id);
      setDetails(response);
      setSuccess(`${member.displayName} eltávolítva a körből.`);
      onCirclesChanged();
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Nem sikerült eltávolítani a tagot.");
    }
  };

  const handleCreateEvent = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!token) {
      onRequireAuth();
      return;
    }

    try {
      await createCircleEvent(token, activeCircle.id, eventForm);
      setSuccess("A körprogram létrejött, és megjelent a kör programjai között.");
      setEventForm({ ...emptyEventForm, district: activeCircle.district });
      await refreshDetails();
      onEventsChanged();
    } catch (eventError) {
      setError(eventError instanceof Error ? eventError.message : "Nem sikerült létrehozni a körprogramot.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-pestikor-ink/45 px-4 py-6 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-white shadow-lift">
        <div className="relative min-h-56 overflow-hidden bg-pestikor-ink text-white">
          <img src={activeCircle.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
          <div className="relative p-5 sm:p-8">
            <button
              type="button"
              className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-pestikor-ink"
              aria-label="Kör bezárása"
              onClick={onClose}
            >
              <X size={20} aria-hidden="true" />
            </button>

            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-black ${activeCircle.accent}`}>
              {activeCircle.category}
            </span>
            <h2 className="mt-4 max-w-3xl text-3xl font-black leading-tight sm:text-4xl">
              {activeCircle.name}
            </h2>
            <p className="mt-3 max-w-2xl text-sm font-semibold leading-7 text-white/85">
              {activeCircle.description}
            </p>

            <div className="mt-6 grid gap-3 text-sm font-black sm:grid-cols-3">
              <span className="rounded-2xl bg-white/12 p-3">
                {activeCircle.memberCount}/{activeCircle.memberLimit} tag
              </span>
              <span className="rounded-2xl bg-white/12 p-3">{activeCircle.adminCount} admin</span>
              <span className="rounded-2xl bg-white/12 p-3">{criteriaText}</span>
            </div>
          </div>
        </div>

        <div className="grid gap-5 p-5 lg:grid-cols-[1.1fr_0.9fr] lg:p-7">
          <div className="grid gap-5">
            {error && <Notice tone="error" text={error} />}
            {success && <Notice tone="success" text={success} />}

            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
              <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-xl font-black text-pestikor-ink">
                  <MessageCircle size={20} aria-hidden="true" />
                  Beszélgetés
                </h3>
                {!isMember && (
                  <span className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
                    Tagoknak
                  </span>
                )}
              </div>

              <div className="mt-4 grid max-h-80 gap-3 overflow-y-auto pr-1">
                {isLoading && <p className="text-sm font-bold text-slate-500">Beszélgetés betöltése...</p>}
                {details?.messages.map((item) => (
                  <div key={item.id} className="rounded-2xl bg-pestikor-fog p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-black text-pestikor-ink">{item.authorName}</span>
                      <span className="text-xs font-bold text-slate-400">
                        {new Date(item.createdAt).toLocaleString("hu-HU", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-medium leading-6 text-slate-700">{item.body}</p>
                  </div>
                ))}
              </div>

              <form className="mt-4 flex gap-2" onSubmit={handleSendMessage}>
                <input
                  className="min-h-12 min-w-0 flex-1 rounded-full border border-slate-200 px-4 text-sm font-semibold"
                  placeholder={isMember ? "Írj a körnek..." : "Csatlakozz az üzenetküldéshez"}
                  value={message}
                  disabled={!isMember}
                  onChange={(event) => setMessage(event.target.value)}
                />
                <button
                  type="submit"
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-pestikor-ink text-white disabled:opacity-40"
                  disabled={!isMember || !message.trim()}
                  aria-label="Üzenet küldése"
                >
                  <Send size={18} aria-hidden="true" />
                </button>
              </form>
            </section>

            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
              <h3 className="flex items-center gap-2 text-xl font-black text-pestikor-ink">
                <CalendarPlus size={20} aria-hidden="true" />
                Körön belüli programok
              </h3>

              <div className="mt-4 grid gap-3">
                {details?.events.length ? (
                  details.events.map((circleEvent) => (
                    <div key={circleEvent.id} className="rounded-2xl bg-pestikor-fog p-4">
                      <p className="text-sm font-black text-pestikor-ink">{circleEvent.title}</p>
                      <p className="mt-1 text-sm font-semibold text-slate-600">
                        {circleEvent.date.replaceAll("-", ". ")}. · {circleEvent.time} · {circleEvent.location}
                      </p>
                      <p className="mt-1 text-xs font-black text-pestikor-ocean">
                        {circleEvent.attendees}/{circleEvent.capacity} résztvevő
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="rounded-2xl bg-pestikor-fog p-4 text-sm font-bold text-slate-500">
                    Még nincs körprogram. A kör adminja hozhat létre elsőként.
                  </p>
                )}
              </div>

              {isCircleAdmin && (
                <form className="mt-5 grid gap-3 rounded-2xl border border-slate-100 p-4" onSubmit={handleCreateEvent}>
                  <p className="text-sm font-black text-pestikor-ink">Új körprogram létrehozása</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input label="Program neve" value={eventForm.title} onChange={(title) => setEventForm({ ...eventForm, title })} />
                    <Input label="Helyszín" value={eventForm.location} onChange={(location) => setEventForm({ ...eventForm, location })} />
                    <Input label="Dátum" type="date" value={eventForm.date} onChange={(date) => setEventForm({ ...eventForm, date })} />
                    <Input label="Időpont" type="time" value={eventForm.time} onChange={(time) => setEventForm({ ...eventForm, time })} />
                    <Input label="Kerület" value={eventForm.district} onChange={(district) => setEventForm({ ...eventForm, district })} />
                    <Input
                      label="Max. létszám"
                      type="number"
                      value={String(eventForm.capacity)}
                      onChange={(capacity) => setEventForm({ ...eventForm, capacity: Number(capacity) })}
                    />
                  </div>
                  <label className="grid gap-2 text-sm font-black text-pestikor-ink">
                    Leírás
                    <textarea
                      className="min-h-24 rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold"
                      value={eventForm.description}
                      onChange={(event) => setEventForm({ ...eventForm, description: event.target.value })}
                    />
                  </label>
                  <button className="rounded-full bg-pestikor-ocean px-5 py-3 text-sm font-black text-white" type="submit">
                    Körprogram létrehozása
                  </button>
                </form>
              )}
            </section>
          </div>

          <aside className="grid content-start gap-5">
            {isCircleAdmin && (
              <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
                <h3 className="flex items-center gap-2 text-xl font-black text-pestikor-ink">
                  <ImagePlus size={20} aria-hidden="true" />
                  Borítókép
                </h3>
                <p className="mt-2 text-sm font-semibold leading-6 text-slate-600">
                  Köradminként cserélheted a kör felső képét. Adj meg egy publikus kép URL-t.
                </p>
                <form className="mt-4 grid gap-3" onSubmit={handleUpdateCover}>
                  <div className="overflow-hidden rounded-2xl bg-pestikor-fog">
                    <img src={activeCircle.imageUrl} alt="" className="h-32 w-full object-cover" />
                  </div>
                  <label className="grid gap-2 text-sm font-black text-pestikor-ink">
                    Kép URL
                    <input
                      className="min-h-12 rounded-xl border border-slate-200 px-3 text-sm font-semibold"
                      type="url"
                      placeholder="https://..."
                      value={coverUrl}
                      onChange={(event) => setCoverUrl(event.target.value)}
                    />
                  </label>
                  <button
                    className="rounded-full bg-pestikor-ink px-5 py-3 text-sm font-black text-white disabled:opacity-40"
                    type="submit"
                    disabled={!coverUrl.trim()}
                  >
                    Borítókép mentése
                  </button>
                </form>
              </section>
            )}

            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
              <h3 className="flex items-center gap-2 text-xl font-black text-pestikor-ink">
                <UsersRound size={20} aria-hidden="true" />
                Létszám és kritériumok
              </h3>
              <div className="mt-4 grid gap-3 rounded-2xl bg-pestikor-fog p-4 text-sm font-bold text-slate-700">
                <span>Létszám: {activeCircle.memberCount}/{activeCircle.memberLimit}</span>
                <span>Kor: {criteriaText}</span>
                <span>Kerület: {activeCircle.district}</span>
              </div>

              {!isMember ? (
                <form className="mt-4 grid gap-3" onSubmit={handleJoin}>
                  <Input label="Életkor" type="number" value={joinAge} onChange={setJoinAge} />
                  <label className="grid gap-2 text-sm font-black text-pestikor-ink">
                    Nem
                    <select
                      className="min-h-12 rounded-xl border border-slate-200 px-3 text-sm font-semibold"
                      value={joinGender}
                      onChange={(event) => setJoinGender(event.target.value)}
                    >
                      <option>Nő</option>
                      <option>Férfi</option>
                      <option>Nem számít</option>
                    </select>
                  </label>
                  <button className="rounded-full bg-pestikor-ink px-5 py-3 text-sm font-black text-white" type="submit">
                    {currentUser ? "Csatlakozom a körhöz" : "Belépés a csatlakozáshoz"}
                  </button>
                </form>
              ) : (
                <div className="mt-4 rounded-2xl bg-pestikor-blush p-4 text-sm font-black text-pestikor-ink">
                  Tag vagy ebben a körben. Szereped: {roleLabel(role)}
                </div>
              )}

              {isCircleAdmin && (
                <form className="mt-4 grid gap-3 rounded-2xl border border-slate-100 p-4" onSubmit={handleUpdateCriteria}>
                  <p className="flex items-center gap-2 text-sm font-black text-pestikor-ink">
                    <SlidersHorizontal size={16} aria-hidden="true" />
                    Kritériumok kezelése
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      label="Minimum életkor"
                      type="number"
                      value={criteriaForm.minAge === null ? "" : String(criteriaForm.minAge)}
                      onChange={(minAge) =>
                        setCriteriaForm({
                          ...criteriaForm,
                          minAge: minAge === "" ? null : Number(minAge),
                        })
                      }
                    />
                    <Input
                      label="Maximum életkor"
                      type="number"
                      value={criteriaForm.maxAge === null ? "" : String(criteriaForm.maxAge)}
                      onChange={(maxAge) =>
                        setCriteriaForm({
                          ...criteriaForm,
                          maxAge: maxAge === "" ? null : Number(maxAge),
                        })
                      }
                    />
                    <Input
                      label="Max. létszám"
                      type="number"
                      value={String(criteriaForm.memberLimit)}
                      onChange={(memberLimit) =>
                        setCriteriaForm({ ...criteriaForm, memberLimit: Number(memberLimit) })
                      }
                    />
                    <label className="grid gap-2 text-sm font-black text-pestikor-ink">
                      Nemi kritérium
                      <select
                        className="min-h-12 rounded-xl border border-slate-200 px-3 text-sm font-semibold"
                        value={criteriaForm.gender}
                        onChange={(event) =>
                          setCriteriaForm({ ...criteriaForm, gender: event.target.value })
                        }
                      >
                        <option>Bárki</option>
                        <option>Nő</option>
                        <option>Férfi</option>
                        <option>Nem számít</option>
                      </select>
                    </label>
                  </div>
                  <button className="rounded-full bg-pestikor-ink px-5 py-3 text-sm font-black text-white" type="submit">
                    Kritériumok mentése
                  </button>
                </form>
              )}
            </section>

            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
              <h3 className="flex items-center gap-2 text-xl font-black text-pestikor-ink">
                <ShieldCheck size={20} aria-hidden="true" />
                Tagok és adminok
              </h3>
              <div className="mt-4 grid max-h-80 gap-2 overflow-y-auto pr-1">
                {details?.members.map((member) => (
                  <div key={member.id} className="flex items-center justify-between gap-3 rounded-2xl bg-pestikor-fog p-3">
                    <div>
                      <p className="text-sm font-black text-pestikor-ink">{member.displayName}</p>
                      <p className="text-xs font-bold text-slate-500">
                        {member.age ? `${member.age} év` : "kor nincs megadva"} · {member.gender || "nem számít"}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-pestikor-ocean">
                        {roleLabel(member.role)}
                      </span>
                      {canRemoveMember(member) && (
                        <button
                          type="button"
                          className="grid h-9 w-9 place-items-center rounded-full bg-white text-red-600 transition hover:bg-red-50"
                          aria-label={`${member.displayName} eltávolítása`}
                          onClick={() => handleRemoveMember(member)}
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {isCircleAdmin && (
                <form className="mt-4 grid gap-3 rounded-2xl border border-slate-100 p-4" onSubmit={handleAddAdmin}>
                  <p className="flex items-center gap-2 text-sm font-black text-pestikor-ink">
                    <UserPlus size={16} aria-hidden="true" />
                    Admin hozzáadása
                  </p>
                  <input
                    className="min-h-12 rounded-xl border border-slate-200 px-3 text-sm font-semibold"
                    placeholder="felhasznalo@email.hu"
                    value={adminEmail}
                    onChange={(event) => setAdminEmail(event.target.value)}
                  />
                  <button className="rounded-full bg-pestikor-ink px-5 py-3 text-sm font-black text-white" type="submit">
                    Adminná teszem
                  </button>
                </form>
              )}
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="grid gap-2 text-sm font-black text-pestikor-ink">
      {label}
      <input
        className="min-h-12 rounded-xl border border-slate-200 px-3 text-sm font-semibold"
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function Notice({ tone, text }: { tone: "error" | "success"; text: string }) {
  return (
    <div
      className={`flex items-start gap-2 rounded-2xl p-4 text-sm font-black ${
        tone === "error" ? "bg-red-50 text-red-700" : "bg-pestikor-fog text-pestikor-ocean"
      }`}
    >
      <AlertCircle size={18} aria-hidden="true" />
      {text}
    </div>
  );
}

function roleLabel(role: string | null) {
  if (role === "owner") return "Tulajdonos";
  if (role === "admin" || role === "site_admin") return "Admin";
  if (role === "member") return "Tag";
  return "Látogató";
}
