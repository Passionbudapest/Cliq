import { Search } from "lucide-react";
import type { SearchFilters } from "../types";

interface SearchBarProps {
  filters: SearchFilters;
  onChange: (updates: Partial<SearchFilters>) => void;
  districts: string[];
  onSubmit: () => void;
}

export function SearchBar({ filters, onChange, districts, onSubmit }: SearchBarProps) {
  void districts;

  return (
    <form
      className="mx-auto flex w-full max-w-2xl items-center gap-3 rounded-full border border-slate-200 bg-white p-2 pl-5 shadow-card"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <label className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-full bg-white">
        <Search className="shrink-0 text-slate-400" size={21} aria-hidden="true" />
        <span className="sr-only">Programok keresése</span>
        <input
          className="min-w-0 flex-1 bg-transparent text-base font-medium text-pestikor-ink placeholder:text-slate-400 focus:outline-none"
          placeholder="Programok keresése..."
          value={filters.query}
          onChange={(event) => onChange({ query: event.target.value })}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              onSubmit();
            }
          }}
        />
      </label>

      <button
        type="submit"
        className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-pestikor-ink text-white shadow-card transition hover:-translate-y-0.5 hover:bg-pestikor-ocean sm:h-14 sm:w-14"
        aria-label="Keresés"
      >
        <Search size={21} aria-hidden="true" />
      </button>
    </form>
  );
}
