// Ama's WhatsApp number, in one place for the scripts. It is still a
// placeholder: before launch, change it here, and in the wa.me and tel: links
// in index.html and shop.html (plain HTML cannot import it).
export const WHATSAPP_NUMBER = "233244000000";

// A link that opens WhatsApp with Ama's number and the message already typed
export function whatsappLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
