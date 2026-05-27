import { Mail, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { login, signup } from "../api";
import type { User } from "../types";

interface AuthModalProps {
  mode: "login" | "signup";
  onModeChange: (mode: "login" | "signup") => void;
  onClose: () => void;
  onAuthenticated: (token: string, user: User) => void;
}

export function AuthModal({ mode, onModeChange, onClose, onAuthenticated }: AuthModalProps) {
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSignup = mode === "signup";

  useEffect(() => {
    setShowEmailForm(false);
    setError("");
  }, [mode]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = isSignup ? await signup(name, email, password) : await login(email, password);
      onAuthenticated(response.token, response.user);
      onClose();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Nem sikerült a belépés.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const socialPlaceholder = () => {
    setError("A social login UI készen van, az éles OAuth bekötéshez provider konfiguráció kell.");
  };

  return (
    <div className="fixed inset-0 z-[60] grid place-items-end bg-black/35 p-0 backdrop-blur-sm sm:place-items-center sm:p-4">
      <div className="w-full max-w-xl rounded-t-[32px] bg-white p-6 shadow-lift sm:rounded-[32px] sm:p-8">
        <div className="flex justify-end">
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-pestikor-ink"
            aria-label="Auth ablak bezárása"
            onClick={onClose}
          >
            <X size={25} aria-hidden="true" />
          </button>
        </div>

        <h2 className="text-center text-4xl font-black tracking-normal text-pestikor-ink">
          {isSignup ? "Regisztráció" : "Bejelentkezés"}
        </h2>

        {!showEmailForm ? (
          <div className="mt-8 grid gap-4">
            <SocialButton provider="google" label={isSignup ? "Folytatás Google-lel" : "Belépés Google-lel"} onClick={socialPlaceholder} />
            <SocialButton provider="apple" label={isSignup ? "Folytatás Apple-lel" : "Belépés Apple-lel"} onClick={socialPlaceholder} />
            <SocialButton provider="facebook" label={isSignup ? "Folytatás Facebookkal" : "Belépés Facebookkal"} onClick={socialPlaceholder} />

            <div className="my-3 grid grid-cols-[1fr_auto_1fr] items-center gap-4 text-sm font-semibold text-slate-500">
              <span className="h-px bg-slate-200" />
              vagy
              <span className="h-px bg-slate-200" />
            </div>

            <button
              type="button"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-pestikor-ink px-5 py-3 text-base font-black text-white transition hover:bg-pestikor-ocean"
              onClick={() => setShowEmailForm(true)}
            >
              <Mail size={19} aria-hidden="true" />
              {isSignup ? "Regisztráció emaillel" : "Belépés emaillel"}
            </button>

            <button
              type="button"
              className="text-center text-base font-semibold text-slate-700"
              onClick={() => onModeChange(isSignup ? "login" : "signup")}
            >
              {isSignup ? "Már van fiókod?" : "Nincs még fiókod?"}{" "}
              <span className="font-black text-pestikor-ocean">
                {isSignup ? "Belépés" : "Regisztráció"}
              </span>
            </button>
          </div>
        ) : (
          <form className="mt-8 grid gap-4" onSubmit={handleSubmit}>
            {isSignup && (
              <label className="grid gap-2 text-sm font-black text-pestikor-ink">
                Név
                <input
                  className="min-h-12 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Ahogy a profilodon látszódjon"
                />
              </label>
            )}
            <label className="grid gap-2 text-sm font-black text-pestikor-ink">
              Email
              <input
                className="min-h-12 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="email@pelda.hu"
                type="email"
              />
            </label>
            <label className="grid gap-2 text-sm font-black text-pestikor-ink">
              Jelszó
              <input
                className="min-h-12 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Legalább 6 karakter"
                type="password"
              />
            </label>

            <button
              type="submit"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-pestikor-ink px-5 py-3 text-base font-black text-white transition hover:bg-pestikor-ocean disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Feldolgozás..." : isSignup ? "Regisztrálok" : "Belépek"}
            </button>

            <button
              type="button"
              className="text-sm font-black text-pestikor-ocean"
              onClick={() => setShowEmailForm(false)}
            >
              Vissza a gyors belépési lehetőségekhez
            </button>
          </form>
        )}

        {error && (
          <div className="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-700">{error}</div>
        )}

        <div className="mt-5 rounded-2xl bg-pestikor-fog p-4 text-sm font-semibold leading-6 text-slate-700">
          Teszt admin: admin@cliq.hu / admin123. Teszt szervező: szervezo@cliq.hu / demo123.
        </div>
      </div>
    </div>
  );
}

function SocialButton({
  provider,
  label,
  onClick,
}: {
  provider: "google" | "apple" | "facebook";
  label: string;
  onClick: () => void;
}) {
  const iconClass =
    provider === "google"
      ? "text-[#4285F4]"
      : provider === "facebook"
        ? "bg-[#1877F2] text-white"
        : "bg-pestikor-ink text-white";
  const mark = provider === "google" ? "G" : provider === "facebook" ? "f" : "A";

  return (
    <button
      type="button"
      className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full border border-slate-300 bg-white px-5 text-base font-black text-pestikor-ink transition hover:border-pestikor-ocean hover:shadow-card"
      onClick={onClick}
    >
      <span className={`grid h-6 w-6 place-items-center rounded-full text-sm font-black ${iconClass}`}>
        {mark}
      </span>
      {label}
    </button>
  );
}
