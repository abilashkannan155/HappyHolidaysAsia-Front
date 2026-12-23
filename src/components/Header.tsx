import { useState } from "react";
import { Globe, List, X, CaretDown, WhatsappLogo, UserCircle } from "@phosphor-icons/react";
import { translations } from "../data";

type Props = { locale: string; setLocale: (value: string) => void; onNavigate: (view: string) => void };

export default function Header({ locale, setLocale, onNavigate }: Props) {
  const [open, setOpen] = useState(false);
  const t = translations[locale] ?? translations.en;
  return (
    <header className="site-header">
      <div className="header-inner">
        <button className="brand" onClick={() => onNavigate("home")} aria-label="Happy Holidays Asia home">
          <span className="brand-mark"><span>H</span><i /></span>
          <span className="brand-copy"><strong>happy holidays</strong><small>ASIA · TRAVEL WITH FEELING</small></span>
        </button>
        <nav className={open ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
          <button onClick={() => { onNavigate("tours"); setOpen(false); }}>{t.explore}</button>
          <button onClick={() => { onNavigate("destinations"); setOpen(false); }}>{t.destinations}</button>
          <div className="nav-dropdown">
            <button onClick={() => onNavigate("categories")}>{t.experiences} <CaretDown size={14}/></button>
            <div className="dropdown-panel">
              {["Holiday packages","Custom trips","FIT","College IV","School tours","Pilgrimage","Strangers trips","Bike tours"].map((name) =>
                <button key={name} onClick={() => { onNavigate("category:"+name); setOpen(false); }}>{name}</button>
              )}
            </div>
          </div>
          <button onClick={() => { onNavigate("about"); setOpen(false); }}>{t.stories}</button>
          <button onClick={() => { onNavigate("contact"); setOpen(false); }}>{t.contact}</button>
          <div className="mobile-locale">
            <select value={locale} onChange={(e) => setLocale(e.target.value)} aria-label="Language">
              <option value="en">English</option><option value="ml">മലയാളം</option><option value="ar">العربية</option><option value="hi">हिन्दी</option>
            </select>
          </div>
        </nav>
        <div className="header-actions">
          <label className="locale-select"><Globe size={16}/><select value={locale} onChange={(e) => setLocale(e.target.value)} aria-label="Select language">
            <option value="en">EN</option><option value="ml">ML</option><option value="ar">AR</option><option value="hi">HI</option>
          </select><CaretDown size={13}/></label>
          <button className="account-btn" onClick={() => onNavigate("portal")} aria-label="Customer and partner portal"><UserCircle size={20}/></button>
          <button className="btn btn-dark header-cta" onClick={() => onNavigate("custom")}>{t.plan}</button>
          <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"}>{open ? <X size={24}/> : <List size={24}/>}</button>
        </div>
      </div>
    </header>
  );
}
