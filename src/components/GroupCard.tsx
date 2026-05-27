import { ShieldCheck, UsersRound } from "lucide-react";
import type { CircleItem } from "../types";

interface GroupCardProps {
  circle: CircleItem;
  onOpen: (circle: CircleItem) => void;
}

export function GroupCard({ circle, onOpen }: GroupCardProps) {
  const ageCriteria = [
    circle.criteria.minAge ? `${circle.criteria.minAge}+` : "",
    circle.criteria.maxAge ? `max. ${circle.criteria.maxAge}` : "",
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[16/10] overflow-hidden">
        <img src={circle.imageUrl} alt={circle.name} className="h-full w-full object-cover" />
        <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-black ${circle.accent}`}>
          {circle.category}
        </span>
      </div>

      <div className="p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-1 text-sm font-black text-pestikor-ocean">
            <UsersRound size={16} aria-hidden="true" />
            {circle.memberCount}/{circle.memberLimit}
          </span>
          <span className="flex items-center gap-1 text-sm font-black text-slate-500">
            <ShieldCheck size={16} aria-hidden="true" />
            {circle.adminCount} admin
          </span>
        </div>

        <h3 className="mt-4 text-xl font-black text-pestikor-ink">{circle.name}</h3>
        <p className="mt-3 min-h-16 text-sm font-medium leading-6 text-slate-600">{circle.description}</p>

        <div className="mt-4 grid gap-2 rounded-2xl bg-pestikor-fog p-3 text-xs font-bold text-slate-600">
          <span>Kerület: {circle.district}</span>
          <span>Kor: {ageCriteria || "nincs megkötés"}</span>
          <span>Nem: {circle.criteria.gender}</span>
        </div>

        <button
          type="button"
          className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-pestikor-ink px-4 py-3 text-sm font-black text-white transition hover:bg-pestikor-ocean"
          onClick={() => onOpen(circle)}
        >
          Kör megnyitása
        </button>
      </div>
    </article>
  );
}
