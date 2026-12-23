import { FormEvent, useState } from "react";
import { X, CheckCircle, WhatsappLogo } from "@phosphor-icons/react";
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

export default function EnquiryModal({
  tour,
  onClose,
  onSubmit
}: {
  tour?: Tour | null;
  onClose: () => void;
  onSubmit: (payload: EnquiryPayload) => void;
}) {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", phone: "", travelDate: "", travellers: "2", message: ""
  });

  const update = (key: keyof typeof form, value: string) =>
    setForm(old => ({ ...old, [key]: value }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit({ ...form, tourId: tour?.id });
    setSent(true);
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={event => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="enquiry-modal" role="dialog" aria-modal="true" aria-labelledby="enquiry-title">
        <button className="modal-close" onClick={onClose} aria-label="Close enquiry form"><X size={20} /></button>
        {sent ? (
          <div className="success-state" role="status">
            <CheckCircle size={48} />
            <h2>Thank you, {form.name.split(" ")[0]}.</h2>
            <p>Your enquiry is saved in this browser preview only. It has not been sent to the company yet. The live CRM submission will activate when the enquiry API is connected.</p>
            <button className="btn btn-dark" onClick={onClose}>Done</button>
          </div>
        ) : (
          <>
            <span className="eyebrow">LET'S PLAN SOMETHING GOOD</span>
            <h2 id="enquiry-title">Your journey starts here.</h2>
            <p className="modal-sub">{tour ? "Tell us a little about " + tour.title + "." : "Share a few details and our team will help shape your trip."}</p>
            <form onSubmit={submit} className="enquiry-form">
              <label>Your name<input required value={form.name} onChange={event => update("name", event.target.value)} placeholder="Full name" autoComplete="name" /></label>
              <div className="form-two">
                <label>Email address<input required type="email" value={form.email} onChange={event => update("email", event.target.value)} placeholder="you@example.com" autoComplete="email" /></label>
                <label>Phone / WhatsApp<input required value={form.phone} onChange={event => update("phone", event.target.value)} placeholder="+91" autoComplete="tel" /></label>
              </div>
              <div className="form-two">
                <label>Preferred date<input type="date" value={form.travelDate} onChange={event => update("travelDate", event.target.value)} /></label>
                <label>Travellers<select value={form.travellers} onChange={event => update("travellers", event.target.value)}><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6+</option></select></label>
              </div>
              <label>Anything we should know?<textarea value={form.message} onChange={event => update("message", event.target.value)} rows={3} placeholder="Budget, interests, special requests..." /></label>
              <label className="consent"><input type="checkbox" required /> I agree to be contacted about this travel enquiry.</label>
              <button className="btn btn-dark form-submit" type="submit">Save enquiry preview <span>→</span></button>
              <a className="whatsapp-inline" href="https://wa.me/910000000000" target="_blank" rel="noreferrer"><WhatsappLogo /> WhatsApp contact placeholder, update business number before launch</a>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
