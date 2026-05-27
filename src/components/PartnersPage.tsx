import {
  ArrowRight,
  Building2,
  CalendarCheck,
  Coffee,
  Handshake,
  Megaphone,
  Sparkles,
  Theater,
  TrendingUp,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";

const audienceCards = [
  {
    title: "Vendéglátóhelyeknek",
    description:
      "Kávézók, bárok, éttermek és borbárok, akik közösségi programokkal töltenék meg a helyet.",
    icon: Coffee,
  },
  {
    title: "Kulturális helyszíneknek",
    description:
      "Koncerthelyszínek, galériák, mozik, színházak és kreatív terek, akik új közönséget szeretnének elérni.",
    icon: Theater,
  },
  {
    title: "Programszervezőknek",
    description:
      "Workshopok, sportesemények, városi séták, networking estek vagy tematikus programok szervezőinek.",
    icon: CalendarCheck,
  },
  {
    title: "Márkáknak és cégeknek",
    description:
      "Olyan cégeknek, akik élményalapú kampányokkal, közösségi jelenléttel vagy eseményekkel szólítanák meg a közönséget.",
    icon: Building2,
  },
];

const benefits = [
  {
    title: "Célzott közönség",
    description:
      "Olyan felhasználókat érhetsz el, akik aktívan keresnek programokat és közösségi élményeket.",
    icon: UsersRound,
  },
  {
    title: "Kiemelt láthatóság",
    description: "A partneri programok külön jelölést és nagyobb vizuális hangsúlyt kapnak.",
    icon: Megaphone,
  },
  {
    title: "Közösségépítő hatás",
    description:
      "Egy jól felépített program nem csak egyszeri látogatót hozhat, hanem visszatérő közösséget is.",
    icon: Handshake,
  },
  {
    title: "Rugalmas megjelenés",
    description:
      "Indíthatsz egyetlen kiemelt programot, vagy építhetsz több eseményből álló havi jelenlétet.",
    icon: TrendingUp,
  },
];

const partnerOptions = [
  {
    title: "Alap megjelenés",
    description: "Programoldal, kategória szerinti listázás és partneri jelölés a Cliq-en.",
    recommended: "egy konkrét programot szeretnél kipróbálni a felületen.",
  },
  {
    title: "Kiemelt program",
    description: "Nagyobb láthatóság, kezdőlapi megjelenés és hangsúlyosabb programkártya.",
    recommended:
      "fontos eseményt, nyitóprogramot, teltházas estét vagy kampányprogramot szeretnél kiemelni.",
  },
  {
    title: "Havi partnercsomag",
    description: "Több program, folyamatos jelenlét és közösségépítő kampányok egy csomagban.",
    recommended:
      "rendszeresen szervezel programokat, vagy hosszabb távon szeretnél közösséget építeni.",
  },
];

const processSteps = [
  {
    title: "Kitöltöd az ajánlatkérő űrlapot",
    description: "Megírod, milyen helyszínt, programot vagy kampányt szeretnél megjeleníteni.",
  },
  {
    title: "Felvesszük veled a kapcsolatot",
    description: "Átnézzük az elképzelést, és segítünk kiválasztani a megfelelő partneri formát.",
  },
  {
    title: "Előkészítjük a program megjelenését",
    description: "Kialakítjuk a programoldalt, a kiemelést és a szükséges szöveges elemeket.",
  },
  {
    title: "A program megjelenik a Cliq-en",
    description: "A felhasználók böngészhetik, menthetik és csatlakozhatnak a programhoz.",
  },
];

const programIdeas = [
  "közös kávézás vagy brunch",
  "borkóstoló",
  "koncert előtti találkozó",
  "társasjáték est",
  "városi séta",
  "kezdő sportprogram",
  "afterwork esemény",
  "workshop",
  "networking est",
  "tematikus közösségi est",
];

const faqs = [
  {
    question: "Miben más egy partneri program, mint egy sima program?",
    answer:
      "A partneri program kiemelt, fizetős megjelenés. Külön jelölést kaphat, nagyobb láthatósággal jelenhet meg, és a célja általában üzleti, közösségépítő vagy kampányjellegű.",
  },
  {
    question: "Magánszemélyként is kell fizetni a programszervezésért?",
    answer:
      "Nem. A magánszemélyek számára az alap programlétrehozás ingyenes marad. A fizetős megjelenés a céges, helyszíni vagy partneri programokra vonatkozik.",
  },
  {
    question: "Mennyibe kerül a partneri megjelenés?",
    answer:
      "A díj a megjelenés típusától, időtartamától és a programok számától függ. Az ajánlatkérés után személyre szabott javaslatot küldünk.",
  },
  {
    question: "Csak budapesti partnerek jelentkezhetnek?",
    answer:
      "A Cliq elsőként Budapestre fókuszál, de később más városok felé is nyit. Ha nem budapesti programban gondolkodsz, akkor is érdemes felvenni velünk a kapcsolatot.",
  },
  {
    question: "Segítetek a program szövegének kialakításában?",
    answer:
      "Igen. Partneri megjelenés esetén segíthetünk abban, hogy a program érthető, vonzó és könnyen csatlakozható legyen a felhasználók számára.",
  },
];

export function PartnersPage() {
  const [submitted, setSubmitted] = useState(false);

  const scrollToForm = () => {
    document.getElementById("ajanlatkeres")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <main className="bg-white text-pestikor-ink">
      <section className="relative overflow-hidden bg-pestikor-fog py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-8">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.3em] text-pestikor-ocean">
              Partnereknek
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight tracking-normal text-pestikor-ink sm:text-5xl">
              Hozz létre programot azoknak, akik csatlakoznának.
            </h1>
            <p className="mt-6 max-w-2xl text-xl font-semibold leading-9 text-slate-700">
              A Cliq-en olyan embereket érhetsz el, akik aktívan keresik, hová menjenek,
              kikkel kapcsolódjanak, és milyen új élményekhez csatlakozzanak.
            </p>
            <p className="mt-5 max-w-2xl text-base font-medium leading-8 text-slate-600">
              Vendéglátóhelyek, kulturális helyszínek, programszervezők és márkák kiemelt
              programokkal jelenhetnek meg a Cliq felületén. A cél nem egyszerű hirdetés, hanem
              valódi részvétel: olyan programok létrehozása, amelyek embereket hoznak össze.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-pestikor-ink px-7 py-4 text-sm font-black text-white shadow-card transition hover:-translate-y-0.5 hover:bg-pestikor-ocean"
                onClick={scrollToForm}
              >
                Ajánlatot kérek
                <ArrowRight size={18} aria-hidden="true" />
              </button>
              <a
                href="#lehetosegek"
                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-7 py-4 text-sm font-black text-pestikor-ink shadow-card transition hover:-translate-y-0.5 hover:border-pestikor-mint"
              >
                Megnézem a lehetőségeket
              </a>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-lift">
            <div className="grid gap-4 sm:grid-cols-2">
              {programIdeas.slice(0, 6).map((idea) => (
                <div key={idea} className="rounded-2xl bg-pestikor-fog p-4 text-sm font-black text-pestikor-ink">
                  {idea}
                </div>
              ))}
            </div>
            <p className="mt-5 rounded-2xl bg-pestikor-blush p-4 text-sm font-semibold leading-6 text-slate-700">
              A legjobban azok a programok működnek, amelyekhez könnyű csatlakozni, van egy
              világos témájuk, és nem csak a helyszínről, hanem az emberekről is szólnak.
            </p>
          </div>
        </div>
      </section>

      <Section eyebrow="Kinek szól?" title="Kiknek ajánljuk?">
        <p className="max-w-3xl text-base font-medium leading-8 text-slate-600">
          A partneri megjelenés azoknak szól, akik nem csak elérést szeretnének, hanem embereket
          hoznának össze egy valódi program köré.
        </p>
        <CardGrid>
          {audienceCards.map((card) => (
            <InfoCard key={card.title} {...card} />
          ))}
        </CardGrid>
      </Section>

      <Section eyebrow="Miért éri meg?" title="Nem csak megjelenés. Kapcsolódási pont.">
        <p className="max-w-3xl text-base font-medium leading-8 text-slate-600">
          A Cliq nem klasszikus hirdetési felületként működik. A partneri programok olyan
          emberekhez jutnak el, akik nyitottak új programokra, új társaságokra és közös élményekre.
        </p>
        <CardGrid>
          {benefits.map((benefit) => (
            <InfoCard key={benefit.title} {...benefit} />
          ))}
        </CardGrid>
      </Section>

      <Section id="lehetosegek" eyebrow="Partneri lehetőségek" title="Választható megjelenési formák">
        <div className="grid gap-5 lg:grid-cols-3">
          {partnerOptions.map((option) => (
            <article key={option.title} className="rounded-2xl bg-pestikor-fog p-6 shadow-card">
              <h3 className="text-xl font-black text-pestikor-ink">{option.title}</h3>
              <p className="mt-4 text-sm font-medium leading-7 text-slate-600">{option.description}</p>
              <div className="mt-5 rounded-2xl bg-white p-4">
                <p className="text-xs font-black uppercase tracking-[0.18em] text-pestikor-ocean">
                  Ajánlott, ha:
                </p>
                <p className="mt-2 text-sm font-semibold leading-6 text-slate-700">{option.recommended}</p>
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section eyebrow="Hogyan működik?" title="Egyszerű folyamat">
        <div className="grid gap-4 lg:grid-cols-4">
          {processSteps.map((step, index) => (
            <article key={step.title} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-pestikor-ink text-sm font-black text-white">
                {index + 1}
              </span>
              <h3 className="mt-5 text-lg font-black text-pestikor-ink">{step.title}</h3>
              <p className="mt-3 text-sm font-medium leading-7 text-slate-600">{step.description}</p>
            </article>
          ))}
        </div>
      </Section>

      <section id="ajanlatkeres" className="bg-pestikor-fog py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.75fr_1.25fr] lg:px-8">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.3em] text-pestikor-ocean">
              Ajánlatkérő űrlap
            </p>
            <h2 className="mt-3 text-3xl font-black text-pestikor-ink">Kérj partneri ajánlatot</h2>
            <p className="mt-4 text-base font-medium leading-8 text-slate-600">
              Töltsd ki az űrlapot, és rövidesen jelentkezünk egy személyre szabott javaslattal.
            </p>
          </div>

          <form className="rounded-2xl bg-white p-5 shadow-lift sm:p-6" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Kapcsolattartó neve" required />
              <Field label="E-mail cím" type="email" required />
              <Field label="Telefonszám" placeholder="Opcionális" />
              <Field label="Cég / helyszín / szervezet neve" required />
              <Field label="Weboldal vagy közösségi oldal" type="url" placeholder="Opcionális" />
              <Select label="Milyen típusú partner vagy?" options={["Vendéglátóhely", "Kulturális helyszín", "Programszervező", "Sport / aktivitás", "Márka / cég", "Egyéb"]} />
              <Field label="Melyik városban vagy kerületben működtök?" required />
              <Select label="Milyen gyakran szerveznétek programot?" options={["Egyszeri program", "Havonta 1 alkalom", "Havonta több alkalom", "Rendszeres programsorozat", "Még nem tudom"]} />
              <Select label="Melyik megjelenési forma érdekel?" options={["Alap megjelenés", "Kiemelt program", "Havi partnercsomag", "Nem tudom, kérek javaslatot"]} />
              <Field label="Tervezett időszak vagy dátum" />
              <label className="grid gap-2 text-sm font-black text-pestikor-ink md:col-span-2">
                Milyen programot szeretnétek megjeleníteni?
                <textarea
                  className="min-h-32 rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-700"
                  placeholder="Írd le röviden a program típusát, célját, várható időpontját és azt, hogy kiknek szólna."
                  required
                />
              </label>
              <label className="grid gap-2 text-sm font-black text-pestikor-ink md:col-span-2">
                Egyéb megjegyzés
                <textarea className="min-h-24 rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-700" />
              </label>
            </div>

            <label className="mt-5 flex items-start gap-3 text-sm font-semibold leading-6 text-slate-700">
              <input className="mt-1" type="checkbox" required />
              Elfogadom, hogy a Cliq az ajánlatkérésem megválaszolásához felhasználja a megadott
              adataimat.
            </label>

            {submitted && (
              <div className="mt-5 rounded-2xl bg-pestikor-fog p-4 text-sm font-black text-pestikor-ocean">
                Köszönjük az érdeklődést! Megkaptuk az ajánlatkérést, és hamarosan jelentkezünk.
              </div>
            )}

            <button
              type="submit"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-pestikor-ink px-6 py-4 text-sm font-black text-white transition hover:bg-pestikor-ocean"
            >
              Ajánlatot kérek
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </form>
        </div>
      </section>

      <Section eyebrow="Bizalomépítő ötletek" title="Milyen programok működhetnek jól a Cliq-en?">
        <div className="flex flex-wrap gap-3">
          {programIdeas.map((idea) => (
            <span key={idea} className="rounded-full bg-pestikor-fog px-4 py-2 text-sm font-black text-pestikor-ink">
              {idea}
            </span>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-base font-medium leading-8 text-slate-600">
          A legjobban azok a programok működnek, amelyekhez könnyű csatlakozni, van egy világos
          témájuk, és nem csak a helyszínről, hanem az emberekről is szólnak.
        </p>
      </Section>

      <Section eyebrow="GYIK" title="Gyakori kérdések">
        <div className="grid gap-4">
          {faqs.map((faq) => (
            <details key={faq.question} className="rounded-2xl bg-pestikor-fog p-5">
              <summary className="cursor-pointer text-base font-black text-pestikor-ink">
                {faq.question}
              </summary>
              <p className="mt-3 text-sm font-medium leading-7 text-slate-600">{faq.answer}</p>
            </details>
          ))}
        </div>
      </Section>

      <section className="bg-pestikor-ink py-16 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <Sparkles className="mx-auto text-pestikor-sun" size={32} aria-hidden="true" />
          <h2 className="mt-5 text-3xl font-black">Építs közösséget egy jól kitalált program köré.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-base font-medium leading-8 text-white/75">
            Akár egyetlen kiemelt eseménnyel indulnál, akár rendszeres programsorozatban
            gondolkodsz, segítünk megtalálni a megfelelő megjelenési formát.
          </p>
          <button
            type="button"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 text-sm font-black text-pestikor-ink transition hover:-translate-y-0.5"
            onClick={scrollToForm}
          >
            Ajánlatot kérek
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </section>
    </main>
  );
}

function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-black uppercase tracking-[0.3em] text-pestikor-ocean">{eyebrow}</p>
        <h2 className="mt-3 max-w-3xl text-3xl font-black leading-tight text-pestikor-ink">{title}</h2>
        <div className="mt-7">{children}</div>
      </div>
    </section>
  );
}

function CardGrid({ children }: { children: ReactNode }) {
  return <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">{children}</div>;
}

function InfoCard({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <article className="rounded-2xl bg-pestikor-fog p-5 shadow-card">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-pestikor-ocean shadow-card">
        <Icon size={22} aria-hidden="true" />
      </span>
      <h3 className="mt-5 text-lg font-black text-pestikor-ink">{title}</h3>
      <p className="mt-3 text-sm font-medium leading-7 text-slate-600">{description}</p>
    </article>
  );
}

function Field({
  label,
  type = "text",
  placeholder,
  required,
}: {
  label: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="grid gap-2 text-sm font-black text-pestikor-ink">
      {label}
      <input
        className="min-h-12 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 placeholder:text-slate-400"
        placeholder={placeholder}
        required={required}
        type={type}
      />
    </label>
  );
}

function Select({ label, options }: { label: string; options: string[] }) {
  return (
    <label className="grid gap-2 text-sm font-black text-pestikor-ink">
      {label}
      <select className="min-h-12 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700">
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
