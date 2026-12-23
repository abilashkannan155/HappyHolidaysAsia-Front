import { FormEvent, useState } from "react";
import { X, CheckCircle, WhatsappLogo } from "@phosphor-icons/react";
import type { Tour } from "../data";
export default function EnquiryModal({ tour, onClose }: { tour?:Tour|null; onClose:()=>void }) {
  const [sent,setSent]=useState(false);
  const [form,setForm]=useState({name:"",email:"",phone:"",travelDate:"",travellers:"2",message:""});
  const update=(key:string,value:string)=>setForm(old=>({...old,[key]:value}));
  const submit=(e:FormEvent)=>{e.preventDefault();setSent(true);};
  return <div className="modal-backdrop" role="presentation" onMouseDown={(e)=>{if(e.target===e.currentTarget)onClose();}}>
    <section className="enquiry-modal" role="dialog" aria-modal="true" aria-labelledby="enquiry-title">
      <button className="modal-close" onClick={onClose} aria-label="Close enquiry form"><X size={20}/></button>
      {sent ? <div className="success-state"><CheckCircle size={48}/><h2>Thank you, {form.name.split(" ")[0]}.</h2><p>Your enquiry is ready for our travel team. This preview does not submit to a live server yet.</p><button className="btn btn-dark" onClick={onClose}>Done</button></div> :
      <><span className="eyebrow">LET'S PLAN SOMETHING GOOD</span><h2 id="enquiry-title">Your journey starts here.</h2><p className="modal-sub">{tour ? "Tell us a little about "+tour.title+"." : "Share a few details and our team will help shape your trip."}</p>
        <form onSubmit={submit} className="enquiry-form">
          <label>Your name<input required value={form.name} onChange={e=>update("name",e.target.value)} placeholder="Full name"/></label>
          <div className="form-two"><label>Email address<input required type="email" value={form.email} onChange={e=>update("email",e.target.value)} placeholder="you@example.com"/></label><label>Phone / WhatsApp<input required value={form.phone} onChange={e=>update("phone",e.target.value)} placeholder="+91"/></label></div>
          <div className="form-two"><label>Preferred date<input type="date" value={form.travelDate} onChange={e=>update("travelDate",e.target.value)}/></label><label>Travellers<select value={form.travellers} onChange={e=>update("travellers",e.target.value)}><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6+</option></select></label></div>
          <label>Anything we should know?<textarea value={form.message} onChange={e=>update("message",e.target.value)} rows={3} placeholder="Budget, interests, special requests..."/></label>
          <label className="consent"><input type="checkbox" required/> I agree to be contacted about this travel enquiry.</label>
          <button className="btn btn-dark form-submit" type="submit">Send enquiry <span>→</span></button>
          <a className="whatsapp-inline" href="https://wa.me/910000000000" target="_blank" rel="noreferrer"><WhatsappLogo/> Prefer WhatsApp? Chat with us</a>
        </form>
      </>}
    </section>
  </div>;
}
