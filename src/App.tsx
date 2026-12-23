import { useMemo, useState } from "react";
import { WhatsappLogo, ArrowUp } from "@phosphor-icons/react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import ToursPage from "./pages/ToursPage";
import DetailPage from "./pages/DetailPage";
import EnquiryModal from "./components/EnquiryModal";
import { tours, type Tour } from "./data";
import { AboutPage, CategoriesPage, ContactPage, CustomPage, DestinationsPage, DestinationTours, LegalPage, PartnerPage, PortalPage, ServicePage } from "./pages/MorePages";

export default function App() {
  const [locale,setLocale]=useState("en");
  const [view,setView]=useState("home");
  const [selectedTour,setSelectedTour]=useState<Tour|null>(null);
  const [enquiry,setEnquiry]=useState<{open:boolean;tour?:Tour|null}>({open:false});
  const rtl=locale==="ar";
  const navigate=(next:string)=>{setSelectedTour(null);setView(next);window.scrollTo({top:0,behavior:"smooth"});};
  const openTour=(tour:Tour)=>{setSelectedTour(tour);window.scrollTo({top:0,behavior:"smooth"});};
  const openEnquiry=(tour?:Tour|null)=>setEnquiry({open:true,tour});
  const category=view.startsWith("category:")?view.split(":")[1]:undefined;
  const destination=view.startsWith("destination:")?view.split(":")[1]:undefined;
  const page=useMemo(()=>{
    if(selectedTour)return <DetailPage tour={selectedTour} onBack={()=>setSelectedTour(null)} onEnquire={()=>openEnquiry(selectedTour)}/>;
    if(view==="home")return <HomePage locale={locale} onNavigate={navigate} onTour={openTour}/>;
    if(view==="tours")return <ToursPage onTour={openTour}/>;
    if(view==="destinations")return <DestinationsPage onNavigate={navigate}/>;
    if(view==="categories")return <CategoriesPage onNavigate={navigate}/>;
    if(view==="custom")return <CustomPage onEnquire={()=>openEnquiry(null)}/>;
    if(view==="partner")return <PartnerPage/>;
    if(view==="portal")return <PortalPage/>;
    if(view==="about")return <AboutPage/>;
    if(view==="contact")return <ContactPage onEnquire={()=>openEnquiry(null)}/>;
    if(view==="corporate")return <ServicePage kind="corporate" onEnquire={()=>openEnquiry(null)}/>;
    if(view==="education")return <ServicePage kind="education" onEnquire={()=>openEnquiry(null)}/>;
    if(view==="privacy"||view==="terms")return <LegalPage kind={view}/>;
    if(category)return <ToursPage category={category} onTour={openTour}/>;
    if(destination)return <DestinationTours name={destination} onTour={openTour}/>;
    return <HomePage locale={locale} onNavigate={navigate} onTour={openTour}/>;
  },[view,selectedTour,locale,category,destination]);
  return <div className="app-shell" dir={rtl?"rtl":"ltr"}>
    <div className="topline"><span>Thoughtful journeys, wherever you call home.</span><span>India · UAE · The world <b>↗</b></span></div>
    <Header locale={locale} setLocale={setLocale} onNavigate={navigate}/>
    {page}
    <Footer locale={locale} onNavigate={navigate}/>
    <a className="floating-whatsapp" href="https://wa.me/910000000000" target="_blank" rel="noreferrer" aria-label="Contact on WhatsApp"><WhatsappLogo size={25}/><span>Let's talk</span></a>
    <button className="back-top" onClick={()=>window.scrollTo({top:0,behavior:"smooth"})} aria-label="Back to top"><ArrowUp/></button>
    {enquiry.open&&<EnquiryModal tour={enquiry.tour} onClose={()=>setEnquiry({open:false})}/>}
  </div>;
}
