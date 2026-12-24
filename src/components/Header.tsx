import { useEffect, useRef, useState } from "react";
import { Globe, List, X, CaretDown, UserCircle } from "@phosphor-icons/react";
import { translations } from "../data";

type Props = { locale: string; setLocale: (value: string) => void; onNavigate: (view: string) => void };

export default function Header({ locale, setLocale, onNavigate }: Props) {
  const [open, setOpen] = useState(false);
  const [experienceOpen, setExperienceOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const experienceRef = useRef<HTMLDivElement>(null);
  useEffect(() => { const onScroll = () => { setScrolled(window.scrollY > 80); setExperienceOpen(false); }; onScroll(); window.addEventListener("scroll", onScroll, { passive: true }); return () => window.removeEventListener("scroll", onScroll); }, []);
  useEffect(() => { const onPointerDown = (event: PointerEvent) => { if (experienceRef.current && !experienceRef.current.contains(event.target as Node)) setExperienceOpen(false); }; const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") { setExperienceOpen(false); setOpen(false); } }; document.addEventListener("pointerdown", onPointerDown); document.addEventListener("keydown", onKeyDown); return () => { document.removeEventListener("pointerdown", onPointerDown); document.removeEventListener("keydown", onKeyDown); }; }, []);
  const t = translations[locale] ?? translations.en;
  const navigate = (view: string) => { onNavigate(view); setOpen(false); setExperienceOpen(false); };

  return (
    <header className={"site-header" + (scrolled ? " is-scrolled" : "") + (window.location.pathname === "/" ? " home-header" : "")}>
      <div className="header-inner">
        <button className="brand" onClick={() => navigate("home")} aria-label="Happy Holidays Asia home">
          <span className="brand-mark"><span>H</span><i /></span>
          <span className="brand-copy"><strong>happy holidays</strong><small>ASIA · TRAVEL WITH FEELING</small></span>
        </button>
        <nav className={open ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
          <button onClick={() => navigate("tours")}>Ways to Travel</button>
          <button onClick={() => navigate("destinations")}>{t.destinations}</button>
          <div ref={experienceRef} className={experienceOpen ? "nav-dropdown is-menu-open" : "nav-dropdown"} onMouseEnter={() => setExperienceOpen(true)} onMouseLeave={() => setExperienceOpen(false)}>
            <button aria-haspopup="true" aria-expanded={experienceOpen} onClick={() => setExperienceOpen(value => !value)}>{t.experiences} <CaretDown size={14} /></button>
            <div className="dropdown-panel mega-menu">
              <section className="mega-menu-intro">
                <span className="eyebrow">FIND YOUR WAY TO GO</span>
                <strong>Journeys for every kind of traveller.</strong>
                <p>From ready-to-go holidays to experiences shaped around your group.</p>
                <button className="mega-feature-link" onClick={() => navigate("categories")}>Explore all experiences <span>↗</span></button>
              </section>
              <section className="mega-menu-group">
                <small>HOLIDAYS & GETAWAYS</small>
                {["Holiday packages","Custom trips","FIT"].map(name => <button key={name} onClick={() => navigate("category:" + name)}>{name}<span>↗</span></button>)}
              </section>
              <section className="mega-menu-group">
                <small>GROUP EXPERIENCES</small>
                {["College IV","School tours","Strangers trips","Bike tours"].map(name => <button key={name} onClick={() => navigate("category:" + name)}>{name}<span>↗</span></button>)}
              </section>
              <section className="mega-menu-group">
                <small>MEANINGFUL JOURNEYS</small>
                <button onClick={() => navigate("category:Pilgrimage")}>Pilgrimage tours<span>↗</span></button>
                <button onClick={() => navigate("offers")}>Current offers<span>↗</span></button>
                <button onClick={() => navigate("custom")}>Talk to a trip specialist<span>↗</span></button>
              </section>
            </div>
          </div>
          <button onClick={() => navigate("travel-history")}>The Story of Travel</button>
          <button onClick={() => navigate("journal")}>Journal</button>
          <button onClick={() => navigate("offers")}>Offers</button>
          <button onClick={() => navigate("gallery")}>Gallery</button>
          <button onClick={() => navigate("about")}>About Us</button>
          <button onClick={() => navigate("contact")}>{t.contact}</button>
          <div className="mobile-locale">
            <label htmlFor="mobile-locale">Language</label>
            <select id="mobile-locale" value={locale} onChange={event => setLocale(event.target.value)}>
              <option value="en">English</option><option value="ml">മലയാളം</option><option value="ar">العربية</option><option value="hi">हिन्दी</option>
            </select>
          </div>
        </nav>
        <div className="header-actions">
          <label className="locale-select"><Globe size={16} /><select value={locale} onChange={event => setLocale(event.target.value)} aria-label="Select language">
            <option value="en">EN</option><option value="ml">ML</option><option value="ar">AR</option><option value="hi">HI</option>
          </select><CaretDown size={13} /></label>
          <button className="account-btn" onClick={() => navigate("portal")} aria-label="Customer and partner portal"><UserCircle size={20} /></button>
          <button className="btn btn-dark header-cta" onClick={() => navigate("custom")}>Talk to a specialist</button>
          <button className="menu-toggle" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}>{open ? <X size={24} /> : <List size={24} />}</button>
        </div>
      </div>
    </header>
  );
}
