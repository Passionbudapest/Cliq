import { ArrowRight, BadgeCheck, Megaphone, TrendingUp } from "lucide-react";

const plans = [
  {
    title: "Látható jelenlét",
    description: "Legyen saját partneri programoldalad, ahol a látogatók gyorsan megértik, mire hívod őket.",
    icon: BadgeCheck,
  },
  {
    title: "Kiemelt ajánlás",
    description: "Jelenj meg hangsúlyosabban azoknak, akik épp új esti, hétvégi vagy közösségi programot keresnek.",
    icon: Megaphone,
  },
  {
    title: "Közösségi kampány",
    description: "Építs visszatérő érdeklődést több programmal, tematikus sorozatokkal és partneri ajánlásokkal.",
    icon: TrendingUp,
  },
];

interface BusinessSectionProps {
  onPartnersClick: () => void;
}

export function BusinessSection({ onPartnersClick }: BusinessSectionProps) {
  return (
    <section id="partnereknek" className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.28em] text-pestikor-ocean">
              Partnereknek
            </p>
            <h2 className="mt-3 max-w-xl text-3xl font-black leading-tight tracking-normal text-pestikor-ink sm:text-4xl">
              Találkozz azokkal, akik tényleg mennének valahova.
            </h2>
            <p className="mt-5 max-w-2xl text-base font-medium leading-8 text-slate-600">
              A Cliq-en vendéglátóhelyek, kulturális terek és programszervezők olyan embereket
              érhetnek el, akik nem csak nézelődnek, hanem társaságot és konkrét élményeket
              keresnek Budapesten.
            </p>
            <p className="mt-3 max-w-2xl text-base font-medium leading-8 text-slate-600">
              A partneri megjelenések külön jelölést, tisztább bizalmi keretet és nagyobb
              figyelmet kapnak a programok között.
            </p>
            <button
              type="button"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-pestikor-ink px-7 py-4 text-sm font-black text-white shadow-card transition hover:-translate-y-0.5 hover:bg-pestikor-ocean"
              onClick={onPartnersClick}
            >
              Partnerként érdekel
              <ArrowRight size={19} aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {plans.map((plan) => {
              const Icon = plan.icon;

              return (
                <article
                  key={plan.title}
                  className="rounded-2xl bg-pestikor-fog p-5 shadow-card transition hover:-translate-y-1 hover:shadow-lift"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-pestikor-ocean shadow-card">
                    <Icon size={21} aria-hidden="true" />
                  </span>
                  <h3 className="mt-6 text-lg font-black leading-tight text-pestikor-ink">
                    {plan.title}
                  </h3>
                  <p className="mt-4 text-sm font-medium leading-7 text-slate-600">
                    {plan.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>

        <div className="mt-14 rounded-2xl border border-dashed border-pestikor-mint/60 bg-white p-5">
          <p className="text-sm font-black text-pestikor-ink">
            Admin MVP jelzés:
            <span className="ml-2 font-semibold text-slate-600">
              később partner jóváhagyás, kiemelési státusz és kampánykezelés kerülhet ide.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
