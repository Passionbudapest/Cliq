import { LogIn } from "lucide-react";
import type { SearchFilters } from "../types";
import { SearchBar } from "./SearchBar";

interface HeroProps {
  filters: SearchFilters;
  onFilterChange: (updates: Partial<SearchFilters>) => void;
  districts: string[];
  onSearchSubmit: () => void;
  onLoginClick: () => void;
}

const heroMoments = [
  {
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=82",
    className: "-left-10 top-20 w-60 -rotate-2 xl:-left-20 xl:w-64",
  },
  {
    image:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=900&q=82",
    className: "left-8 bottom-4 w-64 rotate-2 xl:left-0 xl:w-72",
  },
  {
    image:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=900&q=82",
    className: "-right-10 top-24 w-60 rotate-2 xl:-right-20 xl:w-64",
  },
  {
    image:
      "https://images.unsplash.com/photo-1556484687-30636164638b?auto=format&fit=crop&w=900&q=82",
    className: "right-8 bottom-8 w-64 -rotate-2 xl:right-0 xl:w-72",
  },
];

export function Hero({ filters, onFilterChange, districts, onSearchSubmit, onLoginClick }: HeroProps) {
  return (
    <section id="top" className="relative isolate overflow-hidden bg-white">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-5 sm:px-6 lg:px-8 lg:pb-16 lg:pt-8">
        <SearchBar
          filters={filters}
          onChange={onFilterChange}
          districts={districts}
          onSubmit={onSearchSubmit}
        />

        <div className="relative mt-9 min-h-[520px] sm:mt-12 lg:min-h-[590px]">
          <div className="pointer-events-none hidden lg:block">
            {heroMoments.map((moment) => (
              <HeroMoment key={moment.image} {...moment} />
            ))}
          </div>

          <div className="mx-auto flex max-w-3xl flex-col items-center text-center lg:pt-16">
            <div className="inline-flex items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-card">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-pestikor-ink text-sm font-black text-white">
                C
              </span>
              <span className="text-lg font-black text-pestikor-ink">Cliq</span>
            </div>

            <h1 className="mt-6 text-4xl font-black leading-tight tracking-normal text-pestikor-ink sm:text-5xl lg:text-6xl">
              Ahol a programokból társaság lesz.
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base font-semibold leading-8 text-slate-600 sm:text-lg">
              Koncertek, sport, kávézás vagy közös esték, találj embereket azokhoz a programokhoz,
              amiket amúgy is szívesen csinálnál.
            </p>

            <button
              type="button"
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-pestikor-ink px-8 py-4 text-sm font-black text-white shadow-card transition hover:-translate-y-0.5 hover:bg-pestikor-ocean"
              onClick={onLoginClick}
            >
              <LogIn size={19} aria-hidden="true" />
              Belépés
            </button>

            <div className="mt-14 w-full max-w-xl overflow-hidden rounded-[28px] bg-white p-2 shadow-card sm:max-w-2xl lg:hidden">
              <img
                src={heroMoments[1].image}
                alt="Közös programon részt vevő emberek"
                className="h-48 w-full rounded-[20px] object-cover sm:h-64"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroMoment({ image, className }: { image: string; className: string }) {
  return (
    <div className={`absolute ${className}`}>
      <div className="overflow-hidden rounded-[28px] bg-white p-2 shadow-card">
        <img src={image} alt="" className="h-40 w-full rounded-[20px] object-cover xl:h-44" />
      </div>
    </div>
  );
}
