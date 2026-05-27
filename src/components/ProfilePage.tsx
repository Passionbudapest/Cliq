import { ArrowLeft, BadgeCheck, Shield, UserCircle } from "lucide-react";
import type { User } from "../types";

interface ProfilePageProps {
  currentUser: User | null;
  onRequireAuth: () => void;
  onBackToDashboard: () => void;
}

export function ProfilePage({ currentUser, onRequireAuth, onBackToDashboard }: ProfilePageProps) {
  if (!currentUser) {
    return (
      <main className="bg-pestikor-fog py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-white p-8 text-center shadow-card">
            <UserCircle className="mx-auto text-pestikor-ocean" size={48} aria-hidden="true" />
            <h1 className="mt-4 text-3xl font-black text-pestikor-ink">Profil</h1>
            <p className="mt-3 text-sm font-semibold leading-6 text-slate-600">
              A profil megtekintéséhez előbb be kell jelentkezned.
            </p>
            <button
              type="button"
              className="mt-6 rounded-full bg-pestikor-ocean px-6 py-3 text-sm font-black text-white"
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
    <main className="bg-pestikor-fog py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          className="mb-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-black text-pestikor-ink shadow-card transition hover:text-pestikor-ocean"
          onClick={onBackToDashboard}
        >
          <ArrowLeft size={18} aria-hidden="true" />
          Vissza az irányítópultra
        </button>

        <div className="rounded-2xl bg-white p-6 shadow-lift sm:p-8">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-pestikor-ocean">Profil</p>
          <h1 className="mt-2 text-3xl font-black text-pestikor-ink">Fiók összefoglaló</h1>
          <p className="mt-3 max-w-2xl text-sm font-semibold leading-6 text-slate-600">
            A fióktípust a Cliq kezeli, ezért felhasználóként nem lehet átállítani. Partner státuszt
            partneri egyeztetés után kap egy fiók.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-100 bg-pestikor-fog p-5">
              <UserCircle className="text-pestikor-ocean" size={28} aria-hidden="true" />
              <h2 className="mt-4 text-xl font-black text-pestikor-ink">{currentUser.name}</h2>
              <p className="mt-2 text-sm font-semibold leading-6 text-slate-600">{currentUser.email}</p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-pestikor-blush p-5">
              <BadgeCheck className="text-pestikor-ocean" size={28} aria-hidden="true" />
              <h2 className="mt-4 text-xl font-black text-pestikor-ink">{accountTypeLabel(currentUser)}</h2>
              <p className="mt-2 text-sm font-semibold leading-6 text-slate-600">
                {currentUser.accountType === "partner"
                  ? "Partnerként kiemelt vagy partneri programokat is beküldhetsz jóváhagyásra."
                  : "Felhasználóként programokat hozhatsz létre és csatlakozhatsz közösségekhez."}
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-2xl bg-white p-5 shadow-card">
            <div className="flex items-start gap-3">
              <Shield className="mt-1 shrink-0 text-pestikor-sun" size={22} aria-hidden="true" />
              <div>
                <h3 className="font-black text-pestikor-ink">Jogosultságkezelés</h3>
                <p className="mt-1 text-sm font-semibold leading-6 text-slate-700">
                  Partneri státuszt, admin jogosultságot és köradmin szerepet nem a felhasználó állít
                  magának, hanem a rendszer vagy egy jogosult admin kezeli.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="mt-6 rounded-full bg-pestikor-ink px-6 py-3 text-sm font-black text-white transition hover:bg-pestikor-ocean"
            onClick={onBackToDashboard}
          >
            Rendben, vissza az irányítópultra
          </button>
        </div>
      </div>
    </main>
  );
}

function accountTypeLabel(user: User) {
  return user.accountType === "partner" ? "Partner" : "Felhasználó";
}
