import { CalendarPlus, LayoutDashboard, LogIn, Menu, UserCircle, X } from "lucide-react";
import { useState } from "react";
import type { User } from "../types";

const navItems = [
  { label: "Programok", href: "#programok" },
  { label: "Körök", href: "#korok" },
];

interface HeaderProps {
  currentUser: User | null;
  onLoginClick: () => void;
  onSignupClick: () => void;
  onLogout: () => void;
  onHomeClick: (targetId?: string) => void;
  onCreateClick: () => void;
  onPartnersClick: () => void;
  onProfileClick: () => void;
  onDashboardClick: () => void;
}

export function Header({
  currentUser,
  onLoginClick,
  onSignupClick,
  onLogout,
  onHomeClick,
  onCreateClick,
  onPartnersClick,
  onProfileClick,
  onDashboardClick,
}: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = () => setIsOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/70 bg-white/90 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <button
          type="button"
          className="flex items-center gap-3 text-xl font-black tracking-normal text-pestikor-ink"
          onClick={() => {
            closeMenu();
            if (currentUser) {
              onDashboardClick();
            } else {
              onHomeClick();
            }
          }}
        >
          <span className="grid h-10 w-10 place-items-center rounded-full bg-pestikor-ink text-base font-black text-white shadow-card">
            C
          </span>
          Cliq
        </button>

        <div className="hidden items-center gap-1 lg:flex">
          {!currentUser &&
            navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-pestikor-fog hover:text-pestikor-ocean"
                onClick={(event) => {
                  event.preventDefault();
                  onHomeClick(item.href.slice(1));
                }}
              >
                {item.label}
              </a>
            ))}
          {!currentUser && (
            <button
              type="button"
              className="rounded-full px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-pestikor-fog hover:text-pestikor-ocean"
              onClick={onPartnersClick}
            >
              Partnereknek
            </button>
          )}
          {currentUser && (
            <>
              <button
                type="button"
                className="rounded-full px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-pestikor-fog hover:text-pestikor-ocean"
                onClick={onDashboardClick}
              >
                Irányítópult
              </button>
              <button
                type="button"
                className="rounded-full px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-pestikor-fog hover:text-pestikor-ocean"
                onClick={onCreateClick}
              >
                Program létrehozása
              </button>
            </>
          )}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {currentUser ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full bg-pestikor-ocean px-4 py-2 text-sm font-bold text-white shadow-card transition hover:-translate-y-0.5 hover:bg-pestikor-ink"
                onClick={onCreateClick}
              >
                <CalendarPlus size={18} aria-hidden="true" />
                Új program
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full bg-pestikor-fog px-4 py-2 text-sm font-black text-pestikor-ink transition hover:bg-pestikor-blush"
                onClick={onDashboardClick}
              >
                <LayoutDashboard size={18} aria-hidden="true" />
                {currentUser.name}
              </button>
              <button
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-bold text-pestikor-ink transition hover:border-pestikor-mint hover:text-pestikor-ocean"
                type="button"
                onClick={onLogout}
              >
                Kilépés
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-bold text-pestikor-ink transition hover:border-pestikor-mint hover:text-pestikor-ocean"
                type="button"
                onClick={onLoginClick}
              >
                <LogIn size={18} aria-hidden="true" />
                Bejelentkezés
              </button>
              <button
                className="rounded-full bg-pestikor-ink px-4 py-2 text-sm font-bold text-white transition hover:bg-pestikor-ocean"
                type="button"
                onClick={onSignupClick}
              >
                Regisztráció
              </button>
            </div>
          )}
        </div>

        <button
          className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 text-pestikor-ink lg:hidden"
          type="button"
          aria-label={isOpen ? "Menü bezárása" : "Menü megnyitása"}
          onClick={() => setIsOpen((current) => !current)}
        >
          {isOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </nav>

      {isOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 shadow-card lg:hidden">
          <div className="mx-auto grid max-w-7xl gap-2">
            {!currentUser &&
              navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-xl px-4 py-3 text-sm font-bold text-slate-700 hover:bg-pestikor-fog"
                  onClick={(event) => {
                    event.preventDefault();
                    closeMenu();
                    onHomeClick(item.href.slice(1));
                  }}
                >
                  {item.label}
                </a>
              ))}
            {!currentUser && (
              <button
                type="button"
                className="rounded-xl px-4 py-3 text-left text-sm font-bold text-slate-700 hover:bg-pestikor-fog"
                onClick={() => {
                  closeMenu();
                  onPartnersClick();
                }}
              >
                Partnereknek
              </button>
            )}
            {currentUser && (
              <>
                <button
                  type="button"
                  className="rounded-xl px-4 py-3 text-left text-sm font-bold text-slate-700 hover:bg-pestikor-fog"
                  onClick={() => {
                    closeMenu();
                    onDashboardClick();
                  }}
                >
                  Irányítópult
                </button>
                <button
                  type="button"
                  className="rounded-xl px-4 py-3 text-left text-sm font-bold text-slate-700 hover:bg-pestikor-fog"
                  onClick={() => {
                    closeMenu();
                    onCreateClick();
                  }}
                >
                  Program létrehozása
                </button>
              </>
            )}
            {currentUser ? (
              <div className="mt-2 grid gap-2">
                <button
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-pestikor-ink"
                  type="button"
                  onClick={() => {
                    closeMenu();
                    onDashboardClick();
                  }}
                >
                  <LayoutDashboard size={18} aria-hidden="true" />
                  Irányítópult ({currentUser.name})
                </button>
                <button
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-pestikor-ink"
                  type="button"
                  onClick={() => {
                    closeMenu();
                    onProfileClick();
                  }}
                >
                  <UserCircle size={18} aria-hidden="true" />
                  Profil beállítások
                </button>
                <button
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-pestikor-ink"
                  type="button"
                  onClick={() => {
                    closeMenu();
                    onLogout();
                  }}
                >
                  Kilépés
                </button>
              </div>
            ) : (
              <div className="mt-2 grid gap-2">
                <button
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-pestikor-ink"
                  type="button"
                  onClick={() => {
                    closeMenu();
                    onLoginClick();
                  }}
                >
                  <LogIn size={18} aria-hidden="true" />
                  Bejelentkezés
                </button>
                <button
                  className="inline-flex items-center justify-center rounded-xl bg-pestikor-ink px-4 py-3 text-sm font-bold text-white"
                  type="button"
                  onClick={() => {
                    closeMenu();
                    onSignupClick();
                  }}
                >
                  Regisztráció
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
