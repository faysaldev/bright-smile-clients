"use client";

import { Building2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import {
  useGetSettingsQuery,
  useUpdateSettingsMutation,
} from "@/src/redux/features/settings/settingsApi";
import { ClinicSettings, MAP_EMBED_PREFIX } from "@/src/lib/clinicSettings";

const getErrorMessage = (error: unknown) =>
  (error as { data?: { message?: string } })?.data?.message;

const labelClass =
  "text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1";
const inputClass =
  "h-12 rounded-2xl border-2 border-slate-100 focus:border-primary transition-all bg-slate-50/30 font-medium";

const Field = ({
  label,
  name,
  defaultValue,
  type = "text",
  hint,
  className,
}: {
  label: string;
  name: string;
  defaultValue: string;
  type?: string;
  hint?: string;
  className?: string;
}) => (
  <div className={`space-y-2 ${className ?? ""}`}>
    <label htmlFor={name} className={labelClass}>
      {label}
    </label>
    <Input
      id={name}
      name={name}
      type={type}
      defaultValue={defaultValue}
      className={inputClass}
      required
    />
    {hint && <p className="text-xs text-slate-400 ml-1">{hint}</p>}
  </div>
);

export default function ClinicSettingsForm() {
  const { data, isLoading, isError } = useGetSettingsQuery(undefined);
  const [updateSettings, { isLoading: isSaving }] = useUpdateSettingsMutation();
  const settings = data as ClinicSettings | undefined;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();

    // Google's "Embed a map" copies a whole <iframe>, so accept that too
    const map = value("mapEmbedUrl");
    const mapEmbedUrl = map.match(/src="([^"]+)"/)?.[1] ?? map;

    try {
      await updateSettings({
        clinicName: value("clinicName"),
        contactEmail: value("contactEmail"),
        phone: value("phone"),
        whatsappNumber: value("whatsappNumber"),
        address: value("address"),
        mapEmbedUrl,
        openingHours: {
          mon_fri: value("mon_fri"),
          sat: value("sat"),
          sun: value("sun"),
        },
      }).unwrap();
      toast.success("Clinic settings saved");
    } catch (error) {
      toast.error(getErrorMessage(error) || "Failed to save clinic settings");
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-10 h-10 animate-spin text-primary/30" />
      </div>
    );
  }

  if (isError || !settings) {
    return (
      <p className="py-20 text-center text-sm text-slate-500">
        Clinic settings could not be loaded. Please refresh the page.
      </p>
    );
  }

  return (
    <div className="animate-in fade-in duration-500 space-y-10">
      <div className="pb-8 border-b border-slate-50">
        <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-3">
          <Building2 className="w-8 h-8 text-primary" /> Clinic Details
        </h2>
        <p className="text-slate-400 text-sm font-medium mt-1.5">
          Shown in the website header, footer and contact page.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Field label="Clinic Name" name="clinicName" defaultValue={settings.clinicName} />
          <Field label="Contact Email" name="contactEmail" type="email" defaultValue={settings.contactEmail} />
          <Field label="Phone" name="phone" type="tel" defaultValue={settings.phone} />
          <Field
            label="WhatsApp Number"
            name="whatsappNumber"
            type="tel"
            defaultValue={settings.whatsappNumber}
            hint="Include the country code, for example +880..."
          />
          <Field label="Address" name="address" defaultValue={settings.address} className="sm:col-span-2" />
          <Field
            label="Google Maps Embed Link"
            name="mapEmbedUrl"
            defaultValue={
              settings.mapEmbedUrl.startsWith(MAP_EMBED_PREFIX)
                ? settings.mapEmbedUrl
                : ""
            }
            hint="In Google Maps choose Share, then Embed a map, and paste the code here."
            className="sm:col-span-2"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Field label="Monday – Friday" name="mon_fri" defaultValue={settings.openingHours.mon_fri} />
          <Field label="Saturday" name="sat" defaultValue={settings.openingHours.sat} />
          <Field label="Sunday" name="sun" defaultValue={settings.openingHours.sun} />
        </div>
        <p className="text-xs text-slate-400 ml-1">
          These hours are for display only. To change when patients can book,
          open Doctors and edit each doctor&apos;s schedule.
        </p>

        <Button
          type="submit"
          disabled={isSaving}
          className="w-full sm:w-auto px-12 h-14 rounded-[1.5rem] font-black uppercase tracking-widest"
        >
          {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {isSaving ? "Saving..." : "Save Clinic Details"}
        </Button>
      </form>
    </div>
  );
}
