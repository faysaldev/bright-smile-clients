"use client";

import { ClipboardList, Plus } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import Drawer from "@/src/components/admin/Drawer";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import Pager from "@/src/components/admin/Pager";
import MedicineSearch from "@/src/components/care/MedicineSearch";
import SaveSetForm from "@/src/components/care/SaveSetForm";
import { selectCurrentUser } from "@/src/redux/features/auth/authSlice";
import { useGetMedicinesQuery } from "@/src/redux/features/catalog/catalogApi";
import {
  useGetDoseSetPageQuery,
  useGetUsualDosesQuery,
} from "@/src/redux/features/prescriptions/prescriptionsApi";
import { useGetQueueQuery } from "@/src/redux/features/queue/queueApi";
import { useAppSelector } from "@/src/redux/hooks";
import { usePageNumber } from "@/src/hooks/usePageNumber";
import type { DoseSet, Medicine } from "@/src/lib/careTypes";
import { describeDoseAndDays, formatMedicine, getFirstName, startDose } from "@/src/lib/doses";

/** Deleted medicines are left out, so saving the set also cleans it up. */
const getItems = (set: DoseSet, medicines: Medicine[]) =>
  set.medicines.flatMap((dose) => {
    const medicine = medicines.find(({ _id }) => _id === dose.medicineId);
    return medicine ? [startDose(medicine, dose)] : [];
  });

export default function SavedSetsPage() {
  const doctorId = useAppSelector(selectCurrentUser)?.doctorId ?? "";
  const { page, openPage } = usePageNumber();
  const sets = useGetDoseSetPageQuery(page);
  const medicines = useGetMedicinesQuery();
  const { data: usual = [] } = useGetUsualDosesQuery();
  const { data: queue } = useGetQueueQuery(doctorId, { skip: !doctorId, refetchOnMountOrArgChange: true });
  const [editing, setEditing] = useState<DoseSet | "new" | null>(null);
  const current = queue?.patients.find(({ _id }) => _id === queue.currentId);
  const canUse = current && !current.care?.prescriptionId;

  return (
    <>
      <PageHeader title="My saved sets" subtitle="Only you see these. One tap adds all the medicines.">
        {medicines.data && <MedicineSearch medicines={medicines.data} usual={usual} />}
        <button type="button" disabled={!medicines.data} onClick={() => setEditing("new")} className="site-button site-button-sm bg-accent text-white">
          <Plus size={18} aria-hidden="true" /> New set
        </button>
      </PageHeader>
      {!sets.data?.items.length || !medicines.data ? (
        <ListState
          isError={sets.isError || medicines.isError}
          onRetry={() => {
            sets.refetch();
            medicines.refetch();
          }}
          empty={sets.data && medicines.data && "Save medicines you often give together, such as the ones after an extraction."}
        />
      ) : (
        <ul aria-busy={!sets.currentData} className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {sets.data.items.map((set) => {
            const items = getItems(set, medicines.data!);
            const missing = set.medicines.length - items.length;
            return (
              <li key={set._id} className="admin-panel flex flex-col gap-4 p-6">
                <h2 className="admin-heading flex items-center gap-3 wrap-break-word">
                  <ClipboardList size={22} aria-hidden="true" className="shrink-0 text-accent" />
                  {set.name}
                </h2>
                <ul className="flex-1">
                  {items.map((item) => (
                    <li key={item.medicineId} className="border-t py-2.5 text-[15px] leading-snug">
                      <strong className="block font-semibold">{formatMedicine(item)}</strong>
                      <span className="text-mute">{describeDoseAndDays(item)}</span>
                    </li>
                  ))}
                  {missing > 0 && (
                    <li className="border-t py-2.5 text-[15px] text-wine">
                      {missing} {missing === 1 ? "medicine is" : "medicines are"} no longer in the clinic list
                    </li>
                  )}
                </ul>
                <div className="flex flex-wrap gap-2">
                  {canUse && (
                    <Link href={`/dashboard/prescriptions/new/${current._id}?set=${set._id}`} className="site-button site-button-sm bg-foreground text-white">
                      Use for {getFirstName(current.patientInfo.name)}
                    </Link>
                  )}
                  <button type="button" aria-label={`Edit ${set.name}`} onClick={() => setEditing(set)} className="site-button site-button-sm bg-pale">
                    Edit
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Pager list={sets.data} label="sets" onOpen={openPage} />
      {editing && medicines.data && (
        <Drawer title={editing === "new" ? "New set" : "Edit set"} onClose={() => setEditing(null)}>
          <SaveSetForm
            id={editing === "new" ? undefined : editing._id}
            name={editing === "new" ? "" : editing.name}
            items={editing === "new" ? [] : getItems(editing, medicines.data)}
            medicines={medicines.data}
            usual={usual}
            onClose={() => setEditing(null)}
          />
        </Drawer>
      )}
    </>
  );
}
