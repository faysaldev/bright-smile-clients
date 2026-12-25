"use client";

import { useState } from "react";
import { Copy, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { useAddWalkInMutation } from "@/src/redux/features/queue/queueApi";
import { useGetAllServicesQuery } from "@/src/redux/features/services/servicesApi";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { copyTrackingLink } from "@/src/lib/trackingLink";

const labelClass = "block text-sm font-bold text-slate-700 mb-2";
const inputClass = "h-11 rounded-xl border-slate-200 bg-white";

export default function WalkInForm({
  doctorId,
  onClose,
}: {
  doctorId: string;
  onClose: () => void;
}) {
  const { data: services } = useGetAllServicesQuery(undefined);
  const [addWalkIn, { isLoading }] = useAddWalkInMutation();
  const [added, setAdded] = useState<{
    serial: number;
    trackingToken: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    try {
      setAdded(
        await addWalkIn({
          doctorId,
          serviceId: value("serviceId"),
          name: value("name"),
          phone: value("phone"),
          email: value("email"),
          isNewPatient: form.get("isNewPatient") === "on",
        }).unwrap(),
      );
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to add the patient"));
    }
  };

  if (added) {
    return (
      <div className="text-center py-10 space-y-6">
        <div>
          <p className="text-slate-500">Serial number</p>
          <p className="text-7xl font-bold text-primary tabular-nums">
            {added.serial}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button
            variant="outline"
            className="h-11 rounded-xl gap-2"
            onClick={() => copyTrackingLink(added.trackingToken)}
          >
            <Copy className="w-4 h-4" /> Copy queue link
          </Button>
          <Button className="h-11 px-8 rounded-xl" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-lg">
      <div>
        <label htmlFor="serviceId" className={labelClass}>
          Service
        </label>
        <select
          id="serviceId"
          name="serviceId"
          required
          defaultValue=""
          className={`${inputClass} w-full border px-3 text-sm`}
        >
          <option value="" disabled>
            Choose a service
          </option>
          {services?.map((service: { _id: string; title: string }) => (
            <option key={service._id} value={service._id}>
              {service.title}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="name" className={labelClass}>
          Patient name
        </label>
        <Input id="name" name="name" required className={inputClass} />
      </div>
      <div>
        <label htmlFor="phone" className={labelClass}>
          Phone number
        </label>
        <Input id="phone" name="phone" type="tel" required className={inputClass} />
      </div>
      <div>
        <label htmlFor="email" className={labelClass}>
          Email (optional)
        </label>
        <Input id="email" name="email" type="email" className={inputClass} />
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" name="isNewPatient" defaultChecked /> New patient
      </label>
      <Button type="submit" disabled={isLoading} className="h-11 px-8 rounded-xl">
        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
        Add to queue
      </Button>
    </form>
  );
}
