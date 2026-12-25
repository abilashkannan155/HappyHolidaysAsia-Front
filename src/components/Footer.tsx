import { InstagramLogo, FacebookLogo, YoutubeLogo, WhatsappLogo, EnvelopeSimple, MapPin, Phone } from "@phosphor-icons/react";
import { getTranslations } from "../i18n";
import { DISPLAY_PHONE,getWhatsAppUrl } from "../services/contactService";
export default function Footer({ locale, onNavigate }: { locale:string; onNavigate:(view:string)=>void }) {
  const t = getTranslations(locale);
  return <footer className="footer">
    <div className="footer-main">
      <div className="footer-brand">
        <div className="brand brand-light"><span className="brand-mark"><span>H</span><i/></span><span className="brand-copy"><strong>happy holidays</strong><small>ASIA · TRAVEL WITH FEELING</small></span></div>
        <p>{t.footerIntro}</p>
        <div className="socials"><a href="#" aria-label="Instagram"><InstagramLogo/></a><a href="#" aria-label="Facebook"><FacebookLogo/></a><a href="#" aria-label="YouTube"><YoutubeLogo/></a></div>
      </div>
      <div><h4>{t.explore}</h4><button onClick={()=>onNavigate("tours")}>{t.allJourneys}</button><button onClick={()=>onNavigate("destinations")}>{t.destinations}</button><button onClick={()=>onNavigate("categories")}>{t.travelStyles}</button><button onClick={()=>onNavigate("offers")}>{t.offers}</button></div>
      <div><h4>{t.travelWithUs}</h4><button onClick={()=>onNavigate("custom")}>{t.customTrips}</button><button onClick={()=>onNavigate("partner")}>{t.becomeTravelPartner}</button><button onClick={()=>onNavigate("corporate")}>{t.corporateTravel}</button><button onClick={()=>onNavigate("education")}>{t.educationJourneys}</button></div>
      <div className="footer-contact"><h4>{t.talkToRealPerson}</h4><p><MapPin size={16}/> Kerala, India · Serving travellers worldwide</p><p><Phone size={16}/>  +91 98952 10343</p><p><EnvelopeSimple size={16}/> hello@happyholidaysasia.com</p><a className="footer-whatsapp" href={getWhatsAppUrl()} target="_blank" rel="noreferrer"><WhatsappLogo/> {t.chatOnWhatsApp}</a></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} {t.copyright}</span><div><button onClick={()=>onNavigate("privacy")}>{t.privacy}</button><button onClick={()=>onNavigate("terms")}>{t.terms}</button><button onClick={()=>onNavigate("contact")}>{t.contact}</button></div><span>{t.madeForMeaningfulJourneys}</span></div>
  </footer>;
}
