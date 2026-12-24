import { FormEvent, useState } from "react";
import { X, CheckCircle, WhatsappLogo, ArrowLeft, ArrowRight, CalendarBlank, UsersThree, MapPin } from "@phosphor-icons/react";
import type { Tour } from "../data";

export type EnquiryPayload = {
  name: string;
  email: string;
  phone: string;
  travelDate: string;
  travellers: string;
  message: string;
  tourId?: string;
};

export default function EnquiryModal({ tour, onClose, onSubmit }: {
  tour?: Tour | null;
  onClose: () => void;
  onSubmit: (payload: EnquiryPayload) => Promise<{ reference?: string }>;
}) {
  const [step,setStep]=useState<"details"|"review"|"sent">("details");
  const [form,setForm]=useState({name:"",email:"",phone:"",travelDate:tour?.preferredTravelDate ?? "",travellers:tour?.preferredTravellers ?? "2",message:""});
  const [consented,setConsented]=useState(false);
  const [errors,setErrors]=useState<string[]>([]);
  const [submitting,setSubmitting]=useState(false);
  const [submitError,setSubmitError]=useState("");
  const [reference,setReference]=useState<string>();
  const update=(key:keyof typeof form,value:string)=>setForm(old=>({...old,[key]:value}));
  const today=new Date().toLocaleDateString("en-CA");
  const validate=(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    const next:string[]=[];
    if(!form.name.trim()) next.push("Enter your name.");
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.push("Enter a valid email address.");
    if(form.phone.replace(/\D/g,"").length<8) next.push("Enter a valid phone or WhatsApp number.");
    if(form.travelDate&&form.travelDate<today) next.push("Choose a future travel date.");
    if(!consented) next.push("Please agree to be contacted about this enquiry.");
    setErrors(next);
    if(next.length===0) setStep("review");
  };
  const confirm=async()=>{
    setSubmitting(true); setSubmitError("");
    try {
      const result=await onSubmit({...form,name:form.name.trim(),email:form.email.trim(),phone:form.phone.trim(),message:form.message.trim(),tourId:tour?.id});
      setReference(result.reference); setStep("sent");
    } catch(error) { setSubmitError(error instanceof Error ? error.message : "Unable to submit your enquiry. Please try again."); }
    finally { setSubmitting(false); }
  };
  return <div className="modal-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)onClose();}}>
    <section className="enquiry-modal conversion-modal" role="dialog" aria-modal="true" aria-labelledby="enquiry-title">
      <button className="modal-close" onClick={onClose} aria-label="Close enquiry form"><X size={20}/></button>
      {step==="sent"?<div className="success-state" role="status"><CheckCircle size={48}/><h2>Thank you, {form.name.split(" ")[0]}.</h2><p>Your enquiry has been securely submitted to the travel team. We will contact you using the details provided.</p><div className="conversion-reference">{reference&&<><span>Enquiry reference</span><strong>{reference}</strong></>}<span>Journey</span><strong>{tour?.title??"Custom travel enquiry"}</strong><span>Travellers</span><strong>{form.travellers}</strong>{form.travelDate&&<><span>Preferred date</span><strong>{form.travelDate}</strong></>}</div><button className="btn btn-dark" onClick={onClose}>Done</button></div>:
      <>
        <div className="conversion-progress"><span className={step==="details"?"active":"complete"}>01 <b>Your details</b></span><i/><span className={step==="review"?"active":""}>02 <b>Review</b></span></div>
        {step==="details"?<>
          <span className="eyebrow">LET'S PLAN SOMETHING GOOD</span><h2 id="enquiry-title">Start with the details.</h2>
          <p className="modal-sub">{tour?"Enquire about "+tour.title+".":"Tell our travel team a little about the journey you have in mind."}</p>
          {tour&&<div className="enquiry-tour-summary"><img src={tour.image} alt={tour.imageAlt}/><div><strong>{tour.title}</strong><span><MapPin/> {tour.location}</span><b>From ₹{tour.price.toLocaleString("en-IN")} / person</b></div></div>}
          <form onSubmit={validate} className="enquiry-form" noValidate>
            <label>Your name<input required value={form.name} onChange={e=>update("name",e.target.value)} placeholder="Full name" autoComplete="name"/></label>
            <div className="form-two"><label>Email address<input required type="email" value={form.email} onChange={e=>update("email",e.target.value)} placeholder="you@example.com" autoComplete="email"/></label><label>Phone / WhatsApp<input required type="tel" value={form.phone} onChange={e=>update("phone",e.target.value)} placeholder="+91 phone number" autoComplete="tel"/></label></div>
            <div className="form-two"><label>Preferred travel date<input type="date" min={today} value={form.travelDate} onChange={e=>update("travelDate",e.target.value)}/></label><label>Number of travellers<select value={form.travellers} onChange={e=>update("travellers",e.target.value)}>{Array.from({length:20},(_,i)=><option key={i+1} value={String(i+1)}>{i+1} {i===0?"traveller":"travellers"}</option>)}</select></label></div>
            <label>Anything we should know?<textarea value={form.message} onChange={e=>update("message",e.target.value)} rows={3} placeholder="Budget, interests, room preferences or special requests..."/></label>
            <label className="consent"><input type="checkbox" checked={consented} onChange={e=>setConsented(e.target.checked)}/> I agree to be contacted about this travel enquiry.</label>
            {errors.length>0&&<div className="enquiry-validation" role="alert">{errors.map(error=><span key={error}>{error}</span>)}</div>}
            <button className="btn btn-dark form-submit" type="submit">Review enquiry <ArrowRight/></button>
            <p className="enquiry-privacy-note">Your details are shown here for review only. Secure submission will be enabled when the enquiry API and privacy workflow are connected.</p>
          </form>
        </>:<>
          <span className="eyebrow">PLEASE CHECK BEFORE CONTINUING</span><h2 id="enquiry-title">Review your enquiry.</h2><p className="modal-sub">Make sure the details are correct. No booking or payment is being made at this stage.</p>
          <div className="enquiry-review-card">{tour&&<div className="enquiry-review-tour"><img src={tour.image} alt={tour.imageAlt}/><strong>{tour.title}</strong></div>}
            <div><span>Name</span><strong>{form.name}</strong></div><div><span>Email</span><strong>{form.email}</strong></div><div><span>Phone / WhatsApp</span><strong>{form.phone}</strong></div><div><span>Preferred date</span><strong>{form.travelDate||"Flexible / not decided"}</strong></div><div><span>Travellers</span><strong>{form.travellers}</strong></div>{form.message&&<div className="review-message"><span>Additional notes</span><strong>{form.message}</strong></div>}
          </div>
          <div className="enquiry-review-actions"><button className="btn btn-light" onClick={()=>setStep("details")}><ArrowLeft/> Edit details</button><button className="btn btn-dark" onClick={confirm} disabled={submitting}>{submitting?"Submitting…":"Submit enquiry"} <CheckCircle/></button></div>
          {submitError&&<p className="enquiry-validation" role="alert">{submitError}</p>}<p className="enquiry-privacy-note">Submitting sends an enquiry request only. It does not reserve seats or charge a payment.</p>
        </>}
      </>}
    </section>
  </div>;
}
