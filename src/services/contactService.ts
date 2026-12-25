const configuredNumber=(import.meta.env.VITE_WHATSAPP_NUMBER||"").replace(/\D/g,"");
export const WHATSAPP_NUMBER=configuredNumber||"919895210343";
export function getWhatsAppUrl(message="Hello Happy Holidays Asia, I would like help planning a trip."){
 return "https://wa.me/"+WHATSAPP_NUMBER+"?text="+encodeURIComponent(message);
}
export const DISPLAY_PHONE="+91 98952 10343";
