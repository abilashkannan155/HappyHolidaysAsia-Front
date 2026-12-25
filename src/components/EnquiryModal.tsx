import { FormEvent, useEffect, useRef, useState } from "react";
import { X, CheckCircle, WhatsappLogo, ArrowLeft, ArrowRight, CalendarBlank, UsersThree, MapPin } from "@phosphor-icons/react";
import type { Tour } from "../data";
import { formatTripBrief, type TripBrief } from "../types/tripBrief";
import { getTranslations } from "../i18n";

export type EnquiryPayload = {
  name: string;
  email: string;
  phone: string;
  travelDate: string;
  travellers: string;
  adults: string;
  children: string;
  rooms: string;
  roomPreference: string;
  budget: string;
  message: string;
  tourId?: string;
};

export default function EnquiryModal({ tour, initialBrief, locale = "en", onClose, onSubmit }: {
  tour?: Tour | null;
  locale?: string;
  initialBrief?: TripBrief;
  onClose: () => void;
  onSubmit: (payload: EnquiryPayload) => Promise<{ reference?: string; source: "api" | "demo" }>;
}) {
  const t = getTranslations(locale);
  const [step,setStep]=useState<"details"|"review"|"sent">("details");
  const dialogRef=useRef<HTMLElement>(null);
  useEffect(()=>{
    const dialog=dialogRef.current;
    const first=dialog?.querySelector<HTMLElement>("button, input, select, textarea");
    first?.focus();
    const handleKeyDown=(event:KeyboardEvent)=>{
      if(event.key==="Escape"){onClose();return;}
      if(event.key!=="Tab"||!dialog)return;
      const focusable=Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'));
      if(!focusable.length)return;
      const firstItem=focusable[0],lastItem=focusable[focusable.length-1];
      if(event.shiftKey&&document.activeElement===firstItem){event.preventDefault();lastItem.focus();}
      else if(!event.shiftKey&&document.activeElement===lastItem){event.preventDefault();firstItem.focus();}
    };
    document.addEventListener("keydown",handleKeyDown);
    return()=>document.removeEventListener("keydown",handleKeyDown);
  },[onClose]);
  const [form,setForm]=useState({name:"",email:"",phone:"",travelDate:tour?.preferredTravelDate ?? "",adults:tour?.preferredTravellers ?? "2",children:"0",rooms:"1",roomPreference:"Any suitable option",budget:"Not decided",message:initialBrief ? formatTripBrief(initialBrief) : ""});
  const [consented,setConsented]=useState(false);
  const [errors,setErrors]=useState<string[]>([]);
  const [submitting,setSubmitting]=useState(false);
  const [submitError,setSubmitError]=useState("");
  const [reference,setReference]=useState<string>();
  const [submissionSource,setSubmissionSource]=useState<"api"|"demo">("api");
  const update=(key:keyof typeof form,value:string)=>setForm(old=>({...old,[key]:value}));
  const today=new Date().toLocaleDateString("en-CA");
  const validate=(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    const next:string[]=[];
    if(!form.name.trim()) next.push(t.enquiryErrorName);
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.push(t.enquiryErrorEmail);
    if(form.phone.replace(/\D/g,"").length<8) next.push(t.enquiryErrorPhone);
    if(form.travelDate&&form.travelDate<today) next.push(t.enquiryErrorDate);
    if(!consented) next.push(t.enquiryErrorConsent);
    setErrors(next);
    if(next.length===0) setStep("review");
  };
  const confirm=async()=>{
    setSubmitting(true); setSubmitError("");
    try {
      const result=await onSubmit({...form,travellers:String(Number(form.adults)+Number(form.children)),name:form.name.trim(),email:form.email.trim(),phone:form.phone.trim(),message:form.message.trim(),tourId:tour?.id});
      setReference(result.reference); setSubmissionSource(result.source); setStep("sent");
    } catch(error) { setSubmitError(error instanceof Error ? error.message  : t.enquirySubmitError); }
    finally { setSubmitting(false); }
  };
  return <div className="modal-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)onClose();}}>
    <section ref={dialogRef} className="enquiry-modal conversion-modal" role="dialog" aria-modal="true" aria-labelledby="enquiry-title">
      <button className="modal-close" onClick={onClose} aria-label={t.enquiryClose}><X size={20}/></button>
      {step==="sent"?<div className="success-state" role="status"><CheckCircle size={48}/><h2>{t.enquirySentTitle}, {form.name.split(" ")[0]}.</h2><p>{submissionSource==="api"?t.enquirySentApi:t.enquirySentDemo}</p><div className="conversion-reference">{reference&&<><span>{submissionSource==="api"?t.enquiryReference:t.enquiryDemoReference}</span><strong>{reference}</strong></>}<span>{t.enquiryJourney}</span><strong>{tour?.title??t.enquiryCustomJourney}</strong><span>{t.enquiryTravellers}</span><strong>{Number(form.adults)+Number(form.children)} ({form.adults} {t.enquiryAdults}, {form.children} {t.enquiryChildren})</strong><span>{t.enquiryRooms}</span><strong>{form.rooms} · {form.roomPreference}</strong><span>{t.enquiryBudget}</span><strong>{form.budget}</strong>{form.travelDate&&<><span>{t.enquiryPreferredDate}</span><strong>{form.travelDate}</strong></>}</div><button className="btn btn-dark" onClick={onClose}>{t.enquiryDone}</button></div>:
      <>
        <div className="conversion-progress"><span className={step==="details"?"active":"complete"}>01 <b>{t.enquiryStepDetails}</b></span><i/><span className={step==="review"?"active":""}>02 <b>{t.enquiryStepReview}</b></span></div>
        {step==="details"?<>
          <span className="eyebrow">{t.enquiryEyebrow}</span><h2 id="enquiry-title">{t.enquiryTitle}</h2>
          <p className="modal-sub">{tour ? `${t.enquiryAboutPrefix} ${tour.title}.` : t.enquiryDefaultIntro}</p>
          {tour&&<div className="enquiry-tour-summary"><img src={tour.image} alt={tour.imageAlt}/><div><strong>{tour.title}</strong><span><MapPin/> {tour.location}</span><b>From ₹{tour.price.toLocaleString("en-IN")} / person</b></div></div>}
          {initialBrief&&<section className="enquiry-trip-brief" aria-label={t.enquiryTripBrief}><div><span className="eyebrow">YOUR TRIP BRIEF</span><strong>{initialBrief.destination||t.enquiryDestinationDiscuss}</strong></div><div className="enquiry-trip-brief-grid"><span>{t.enquiryTravellerType}<strong>{initialBrief.travellerType}</strong></span><span>{t.enquiryTravelStyle}<strong>{initialBrief.travelStyle}</strong></span><span>{t.enquiryTravellers}<strong>{initialBrief.adults} adults · {initialBrief.children} children</strong></span><span>{t.enquiryDuration}<strong>{initialBrief.duration}</strong></span><span>{t.enquiryInterests}<strong>{initialBrief.interests}</strong></span><span>{t.enquiryBudget}<strong>{initialBrief.budget}</strong></span><span>{t.enquiryTravelPeriod}<strong>{initialBrief.travelPeriod}</strong></span></div>{initialBrief.route.length>0&&<p><b>{t.enquiryRoute}:</b> {initialBrief.route.map(stop=>stop.destination+" ("+stop.days+" days)").join(" → ")}</p>}<p className="enquiry-privacy-note">{t.enquiryBriefEditNote}</p></section>}<form onSubmit={validate} className="enquiry-form" noValidate>
            <label>{t.enquiryName}<input required value={form.name} onChange={e=>update("name",e.target.value)} placeholder={t.enquiryNamePlaceholder} autoComplete="name"/></label>
            <div className="form-two"><label>{t.enquiryEmail}<input required type="email" value={form.email} onChange={e=>update("email",e.target.value)} placeholder={t.enquiryEmailPlaceholder} autoComplete="email"/></label><label>{t.enquiryPhone}<input required type="tel" value={form.phone} onChange={e=>update("phone",e.target.value)} placeholder={t.enquiryPhonePlaceholder} autoComplete="tel"/></label></div>
            <div className="form-two"><label>{t.enquiryDate}<input type="date" min={today} value={form.travelDate} onChange={e=>update("travelDate",e.target.value)}/></label><label>{t.enquiryAdults}<select value={form.adults} onChange={e=>update("adults",e.target.value)}>{Array.from({length:20},(_,i)=><option key={i+1} value={String(i+1)}>{i+1} {i===0?t.enquiryAdult:t.enquiryAdultPlural}</option>)}</select></label></div>
            <div className="form-three"><label>{t.enquiryChildren}<select value={form.children} onChange={e=>update("children",e.target.value)}>{Array.from({length:11},(_,i)=><option key={i} value={String(i)}>{i} {i===1?t.enquiryChild:t.enquiryChildPlural}</option>)}</select></label><label>{t.enquiryRoomsRequired}<select value={form.rooms} onChange={e=>update("rooms",e.target.value)}>{Array.from({length:11},(_,i)=><option key={i+1} value={String(i+1)}>{i+1} {i===0?t.enquiryRoom:t.enquiryRoomPlural}</option>)}</select></label><label>{t.enquiryRoomPreference}<select value={form.roomPreference} onChange={e=>update("roomPreference",e.target.value)}><option value="Any suitable option">{t.enquiryAnyRoom}</option><option value="Single occupancy">{t.enquirySingleRoom}</option><option value="Double / twin sharing">{t.enquiryDoubleRoom}</option><option value="Family room">{t.enquiryFamilyRoom}</option><option value="Connecting rooms">{t.enquiryConnectingRooms}</option></select></label></div>
            <label>{t.enquiryApproxBudget}<select value={form.budget} onChange={e=>update("budget",e.target.value)}><option value="Not decided">{t.enquiryBudgetUndecided}</option><option value="Under ₹25,000">{t.enquiryBudgetUnder25}</option><option value="₹25,000 – ₹50,000">{t.enquiryBudget25to50}</option><option value="₹50,000 – ₹1 lakh">{t.enquiryBudget50to100}</option><option value="₹1 lakh – ₹2 lakh">{t.enquiryBudget100to200}</option><option value="₹2 lakh+">{t.enquiryBudgetOver200}</option></select></label>
            <label>{t.enquiryAdditionalNotes}<textarea value={form.message} onChange={e=>update("message",e.target.value)} rows={3} placeholder={t.enquiryNotesPlaceholder}/></label>
            <label className="consent"><input type="checkbox" checked={consented} onChange={e=>setConsented(e.target.checked)}/> {t.enquiryConsent}</label>
            {errors.length>0&&<div className="enquiry-validation" role="alert">{errors.map(error=><span key={error}>{error}</span>)}</div>}
            <button className="btn btn-dark form-submit" type="submit">{t.enquiryReviewButton} <ArrowRight/></button>
            <p className="enquiry-privacy-note">{t.enquiryPrivacyNote}</p>
          </form>
        </>:<>
          <span className="eyebrow">{t.enquiryCheckEyebrow}</span><h2 id="enquiry-title">{t.enquiryReviewTitle}</h2><p className="modal-sub">{t.enquiryReviewIntro}</p>
          <div className="enquiry-review-card">{tour&&<div className="enquiry-review-tour"><img src={tour.image} alt={tour.imageAlt}/><strong>{tour.title}</strong></div>}
            <div><span>{t.enquiryNameLabel}</span><strong>{form.name}</strong></div><div><span>{t.enquiryEmailLabel}</span><strong>{form.email}</strong></div><div><span>{t.enquiryPhoneLabel}</span><strong>{form.phone}</strong></div><div><span>{t.enquiryDateLabel}</span><strong>{form.travelDate||t.enquiryFlexibleDate}</strong></div><div><span>{t.enquiryTravellersLabel}</span><strong>{Number(form.adults)+Number(form.children)} ({form.adults} adults, {form.children} children)</strong></div>{form.message&&<div className="review-message"><span>{t.enquiryAdditionalNotesLabel}</span><strong>{form.message}</strong></div>}
          </div>
          <div className="enquiry-review-actions"><button className="btn btn-light" onClick={()=>setStep("details")}><ArrowLeft/> {t.enquiryEditDetails}</button><button className="btn btn-dark" onClick={confirm} disabled={submitting}>{submitting?t.enquirySubmitting:t.enquirySubmit} <CheckCircle/></button></div>
          {submitError&&<p className="enquiry-validation" role="alert">{submitError}</p>}<p className="enquiry-privacy-note">{t.enquirySubmissionNote}</p>
        </>}
      </>}
    </section>
  </div>;
}
