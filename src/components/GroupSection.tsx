import { ArrowRight, UsersRound } from "lucide-react";
import type { CircleItem } from "../types";
import { GroupCard } from "./GroupCard";

interface GroupSectionProps {
  circles: CircleItem[];
  isLoading: boolean;
  onOpenCircle: (circle: CircleItem) => void;
}

export function GroupSection({ circles, isLoading, onOpenCircle }: GroupSectionProps) {
  const visibleCircles = circles.slice(0, 4);

  return (
    <section id="korok" className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-5">
          <div>
            <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-pestikor-ocean">
              <UsersRound size={16} aria-hidden="true" />
              Körök
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-normal text-pestikor-ink sm:text-3xl">
              Közösségek, ahova könnyű becsatlakozni
            </h2>
          </div>
          <span className="hidden rounded-full bg-pestikor-fog px-4 py-2 text-sm font-black text-pestikor-ink sm:inline-flex">
            {isLoading ? "Betöltés..." : `${visibleCircles.length} ajánlat`}
          </span>
        </div>

        {isLoading ? (
          <div className="mt-7 rounded-2xl bg-pestikor-fog p-5 text-sm font-black text-slate-600 shadow-card">
            Körök betöltése az adatbázisból...
          </div>
        ) : (
          <div className="no-scrollbar -mx-4 mt-7 flex snap-x gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
            {visibleCircles.map((circle) => (
              <div key={circle.id} className="w-[82vw] max-w-sm shrink-0 snap-start md:w-[340px]">
                <GroupCard circle={circle} onOpen={onOpenCircle} />
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex justify-center">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-black text-pestikor-ink shadow-card transition hover:-translate-y-0.5 hover:border-pestikor-mint hover:text-pestikor-ocean"
          >
            Továbbiak
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
