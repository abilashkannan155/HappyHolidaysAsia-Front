import { InstagramLogo, FacebookLogo, YoutubeLogo, WhatsappLogo, EnvelopeSimple, MapPin, Phone } from "@phosphor-icons/react";
import { translations } from "../data";
export default function Footer({ locale, onNavigate }: { locale:string; onNavigate:(view:string)=>void }) {
  const t = translations[locale] ?? translations.en;
  return <footer className="footer">
    <div className="footer-main">
      <div className="footer-brand">
        <div className="brand brand-light"><span className="brand-mark"><span>H</span><i/></span><span className="brand-copy"><strong>happy holidays</strong><small>ASIA · TRAVEL WITH FEELING</small></span></div>
        <p>We believe the best journeys are not only about where you go, but how you feel along the way.</p>
        <div className="socials"><a href="#" aria-label="Instagram"><InstagramLogo/></a><a href="#" aria-label="Facebook"><FacebookLogo/></a><a href="#" aria-label="YouTube"><YoutubeLogo/></a></div>
      </div>
      <div><h4>Explore</h4><button onClick={()=>onNavigate("tours")}>All journeys</button><button onClick={()=>onNavigate("destinations")}>Destinations</button><button onClick={()=>onNavigate("categories")}>Travel styles</button><button onClick={()=>onNavigate("offers")}>Offers</button></div>
      <div><h4>Travel with us</h4><button onClick={()=>onNavigate("custom")}>Custom trips</button><button onClick={()=>onNavigate("partner")}>Become a travel partner</button><button onClick={()=>onNavigate("corporate")}>Corporate travel</button><button onClick={()=>onNavigate("education")}>Education journeys</button></div>
      <div className="footer-contact"><h4>Talk to a real person</h4><p><MapPin size={16}/> Kerala, India · Serving travellers worldwide</p><p><Phone size={16}/> +91 00000 00000</p><p><EnvelopeSimple size={16}/> hello@happyholidaysasia.com</p><a className="footer-whatsapp" href="https://wa.me/910000000000" target="_blank" rel="noreferrer"><WhatsappLogo/> Chat on WhatsApp</a></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Happy Holidays Asia. All journeys welcome.</span><div><button onClick={()=>onNavigate("privacy")}>Privacy</button><button onClick={()=>onNavigate("terms")}>Terms</button><button onClick={()=>onNavigate("contact")}>{t.contact}</button></div><span>Made for meaningful journeys.</span></div>
  </footer>;
}
