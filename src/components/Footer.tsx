interface FooterProps {
  onCreateClick: () => void;
  onHomeClick: (targetId?: string) => void;
  onPartnersClick: () => void;
}

export function Footer({ onCreateClick, onHomeClick, onPartnersClick }: FooterProps) {
  return (
    <footer className="border-t border-slate-100 bg-pestikor-ink py-10 text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <div className="flex items-center gap-3 text-xl font-black">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-sm font-black text-pestikor-ink">
              C
            </span>
            Cliq
          </div>
          <p className="mt-3 max-w-xl text-sm font-medium leading-6 text-white/70">
            Mindig van kihez csatlakozni. Budapesti programkereső és közösségi platform MVP verzióban.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm font-bold text-white/78">
          <a
            href="#programok"
            className="hover:text-white"
            onClick={(event) => {
              event.preventDefault();
              onHomeClick("programok");
            }}
          >
            Programok
          </a>
          <a
            href="#korok"
            className="hover:text-white"
            onClick={(event) => {
              event.preventDefault();
              onHomeClick("korok");
            }}
          >
            Körök
          </a>
          <a
            href="#partnereknek"
            className="hover:text-white"
            onClick={(event) => {
              event.preventDefault();
              onPartnersClick();
            }}
          >
            Partnereknek
          </a>
          <button type="button" className="font-bold hover:text-white" onClick={onCreateClick}>
            Program létrehozása
          </button>
        </div>
      </div>
    </footer>
  );
}
