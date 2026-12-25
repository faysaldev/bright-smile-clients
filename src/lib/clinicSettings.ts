export interface ClinicSettings {
  clinicName: string;
  contactEmail: string;
  phone: string;
  address: string;
  mapEmbedUrl: string;
  whatsappNumber: string;
  openingHours: { mon_fri: string; sat: string; sun: string };
}

export const MAP_EMBED_PREFIX = "https://www.google.com/maps/embed";

// Shown while settings load or if the API cannot be reached
const fallbackSettings: ClinicSettings = {
  clinicName: "BrightSmile Dental",
  contactEmail: "hello@brightsmile.com",
  phone: "(123) 456-7890",
  address: "123 Dental Ave, Suite 100, New York, NY 10001",
  mapEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.215!2d-73.9857!3d40.7484!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDDCsDQ0JzU0LjIiTiA3M8KwNTknMDguNSJX!5e0!3m2!1sen!2sus!4v1",
  whatsappNumber: "1234567890",
  openingHours: {
    mon_fri: "8:00 AM – 6:00 PM",
    sat: "9:00 AM – 3:00 PM",
    sun: "Closed",
  },
};

/** Turns the API settings into display values for the public site. */
export const getClinicInfo = (settings?: Partial<ClinicSettings>) => {
  const info = { ...fallbackSettings, ...settings };
  const hours = { ...fallbackSettings.openingHours, ...settings?.openingHours };
  return {
    ...info,
    mapEmbedUrl: info.mapEmbedUrl.startsWith(MAP_EMBED_PREFIX)
      ? info.mapEmbedUrl
      : fallbackSettings.mapEmbedUrl,
    phoneHref: `tel:${info.phone.replace(/[^\d+]/g, "")}`,
    whatsappHref: `https://wa.me/${info.whatsappNumber.replace(/\D/g, "")}`,
    hoursRows: [
      ["Monday – Friday", hours.mon_fri],
      ["Saturday", hours.sat],
      ["Sunday", hours.sun],
    ],
  };
};
