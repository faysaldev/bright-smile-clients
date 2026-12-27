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
  clinicName: "Smile Cue",
  contactEmail: "hello@brightsmile.com",
  phone: "(123) 456-7890",
  address: "123 Dental Ave, Suite 100, New York, NY 10001",
  mapEmbedUrl: "",
  whatsappNumber: "1234567890",
  openingHours: {
    mon_fri: "8:00 AM – 6:00 PM",
    sat: "9:00 AM – 3:00 PM",
    sun: "Closed",
  },
};

/** "9:00 AM - 6:00 PM" becomes "9 AM to 6 PM". */
const formatHours = (hours: string) =>
  hours.replace(/:00/g, "").replace(/\s*[-–]\s*/, " to ");

/** Turns the API settings into display values for the public site. */
export const getClinicInfo = (settings?: Partial<ClinicSettings>) => {
  const info = { ...fallbackSettings, ...settings };
  // Existing installs can still return the original default clinic name.
  if (/^bright\s*smile(?: dental(?: clinic)?)?$/i.test(info.clinicName.trim())) {
    info.clinicName = fallbackSettings.clinicName;
  }
  const hours = { ...fallbackSettings.openingHours, ...settings?.openingHours };
  return {
    ...info,
    // Empty until a real map is saved in the settings
    mapEmbedUrl: info.mapEmbedUrl.startsWith(MAP_EMBED_PREFIX)
      ? info.mapEmbedUrl
      : "",
    mapHref: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(info.address)}`,
    phoneHref: `tel:${info.phone.replace(/[^\d+]/g, "")}`,
    whatsappHref: `https://wa.me/${info.whatsappNumber.replace(/\D/g, "")}`,
    hoursRows: [
      ["Monday to Friday", hours.mon_fri],
      ["Saturday", hours.sat],
      ["Sunday", hours.sun],
    ].map(([day, time]) => [day, formatHours(time)]),
  };
};
