"use client";

import { Clock3, Hospital } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import FormError from "@/src/components/admin/FormError";
import ListState from "@/src/components/admin/ListState";
import SettingsSection from "@/src/components/admin/SettingsSection";
import {
  useGetSettingsQuery,
  useUpdateSettingsMutation,
} from "@/src/redux/features/settings/settingsApi";
import { MAP_EMBED_PREFIX } from "@/src/lib/clinicSettings";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { getText } from "@/src/lib/formText";

export default function ClinicSettingsForm() {
  const { data: settings, isError, refetch } = useGetSettingsQuery();
  const [updateSettings, { isLoading }] = useUpdateSettingsMutation();
  const [error, setError] = useState("");

  if (!settings) return <ListState isError={isError} onRetry={refetch} />;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    // Google's "Embed a map" copies a whole <iframe>, so accept that too
    const map = getText(form, "mapEmbedUrl");
    setError("");
    try {
      await updateSettings({
        clinicName: getText(form, "clinicName"),
        phone: getText(form, "phone"),
        whatsappNumber: getText(form, "whatsappNumber"),
        contactEmail: getText(form, "contactEmail"),
        address: getText(form, "address"),
        mapEmbedUrl: map.match(/src="([^"]+)"/)?.[1] ?? map,
        openingHours: {
          mon_fri: getText(form, "mon_fri"),
          sat: getText(form, "sat"),
          sun: getText(form, "sun"),
        },
      }).unwrap();
      toast.success("The changes are saved");
    } catch (failure) {
      setError(getErrorMessage(failure, "The changes were not saved. Please try again."));
    }
  };

  const { openingHours, mapEmbedUrl } = settings;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <SettingsSection
        icon={Hospital}
        title="Clinic details"
        text="Shown at the bottom of every page of the website, on the contact page and on the booking PDF."
      >
        <label className="field-label">
          Clinic name
          <input name="clinicName" required defaultValue={settings.clinicName} className="field" />
        </label>
        <label className="field-label">
          Phone
          <input name="phone" type="tel" required defaultValue={settings.phone} className="field" />
        </label>
        <label className="field-label">
          WhatsApp, with the country code
          <input name="whatsappNumber" type="tel" required defaultValue={settings.whatsappNumber} className="field" />
        </label>
        <label className="field-label">
          Email
          <input name="contactEmail" type="email" required defaultValue={settings.contactEmail} className="field" />
        </label>
        <label className="field-label">
          Address
          <input name="address" required defaultValue={settings.address} className="field" />
        </label>
        <div>
          <label className="field-label">
            Google map (optional)
            <input
              name="mapEmbedUrl"
              aria-describedby="map-help"
              defaultValue={mapEmbedUrl?.startsWith(MAP_EMBED_PREFIX) ? mapEmbedUrl : ""}
              className="field"
            />
          </label>
          <p id="map-help" className="mt-2 text-sm text-mute">
            In Google Maps choose Share, then Embed a map, and paste the code here.
          </p>
        </div>
      </SettingsSection>
      <SettingsSection
        icon={Clock3}
        title="Opening hours"
        text="Patients read these on the website. The times they can book come from the schedule of each doctor."
      >
        <label className="field-label">
          Monday to Friday
          <input name="mon_fri" required defaultValue={openingHours.mon_fri} className="field" />
        </label>
        <label className="field-label">
          Saturday
          <input name="sat" required defaultValue={openingHours.sat} className="field" />
        </label>
        <label className="field-label">
          Sunday
          <input name="sun" required defaultValue={openingHours.sun} className="field" />
        </label>
        <FormError message={error} />
        <button type="submit" disabled={isLoading} className="site-button self-start bg-accent text-white">
          {isLoading ? "Saving" : "Save clinic details"}
        </button>
      </SettingsSection>
    </form>
  );
}
