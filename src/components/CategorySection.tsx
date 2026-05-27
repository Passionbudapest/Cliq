import {
  BriefcaseBusiness,
  Coffee,
  Gamepad2,
  HeartHandshake,
  type LucideIcon,
  Map,
  Music,
  Palette,
  Trophy,
} from "lucide-react";
import type { Category } from "../types";

interface CategorySectionProps {
  categories: Category[];
  selectedCategory: string;
  onSelect: (category: string) => void;
}

const categoryMeta: Record<Category, { icon: LucideIcon; description: string }> = {
  Sport: { icon: Trophy, description: "futás, kosár, mozgás" },
  Koncert: { icon: Music, description: "élőzene és társaság" },
  Gasztro: { icon: Coffee, description: "kávé, bor, városi ízek" },
  Kultúra: { icon: Palette, description: "kiállítások és színház" },
  Társasjáték: { icon: Gamepad2, description: "asztali játékok" },
  Ismerkedés: { icon: HeartHandshake, description: "új barátok" },
  Kirándulás: { icon: Map, description: "városi és zöld utak" },
  "Üzleti networking": { icon: BriefcaseBusiness, description: "kapcsolatépítés" },
};

export function CategorySection({ categories, selectedCategory, onSelect }: CategorySectionProps) {
  return (
    <section className="bg-white py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.2em] text-pestikor-ocean">
              Kategóriák
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-normal text-pestikor-ink">
              Kezdd azzal, ami érdekel
            </h2>
          </div>
          <button
            type="button"
            className="self-start rounded-full border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 transition hover:border-pestikor-mint hover:text-pestikor-ocean sm:self-auto"
            onClick={() => onSelect("")}
          >
            Összes kategória
          </button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = categoryMeta[category].icon;
            const isSelected = selectedCategory === category;

            return (
              <button
                key={category}
                type="button"
                className={`group rounded-2xl border p-5 text-left shadow-card transition hover:-translate-y-1 ${
                  isSelected
                    ? "border-pestikor-mint bg-pestikor-fog"
                    : "border-slate-100 bg-white hover:border-pestikor-mint/60"
                }`}
                onClick={() => onSelect(isSelected ? "" : category)}
              >
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-pestikor-blush text-pestikor-ocean transition group-hover:bg-pestikor-ocean group-hover:text-white">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <span className="mt-4 block text-lg font-black text-pestikor-ink">{category}</span>
                <span className="mt-1 block text-sm font-medium text-slate-500">
                  {categoryMeta[category].description}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
