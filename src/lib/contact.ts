/** The one phone number, also on WhatsApp. */
export const PHONE = { display: "+212 766 171 159", tel: "tel:+212766171159", wa: "https://wa.me/212766171159" };

/** A WhatsApp chat with the message already written. */
export function whatsappUrl(text: string): string {
  return `${PHONE.wa}?text=${encodeURIComponent(text)}`;
}
