"use client";

import { useState } from "react";
import Image from "next/image";
import Chip from "@/src/components/admin/Chip";
import Drawer from "@/src/components/admin/Drawer";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import TreatmentForm from "@/src/components/admin/TreatmentForm";
import { useGetAllServicesQuery } from "@/src/redux/features/services/servicesApi";
import type { Treatment } from "@/src/lib/adminTypes";
import { getTeethImage } from "@/src/lib/treatments";

export default function TreatmentsPage() {
  const { data: treatments, isError, refetch } = useGetAllServicesQuery({ includeHidden: true });
  const [editing, setEditing] = useState<Treatment | "new" | null>(null);

  return (
    <>
      <PageHeader title="Treatments" subtitle="These show on the website and in booking">
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="site-button site-button-sm bg-accent text-white"
        >
          Add treatment
        </button>
      </PageHeader>
      {!treatments?.length ? (
        <ListState
          isError={isError}
          onRetry={refetch}
          empty={treatments && "Add your first treatment. Patients can book it right away."}
        />
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {treatments.map((treatment) => {
            const { _id, slug, title, priceRange, duration, status } = treatment;
            const isHidden = status === "inactive";
            return (
              <li key={_id} className="admin-panel flex gap-4 p-4 sm:gap-5">
                <div className="flex w-26 shrink-0 items-center rounded-xl bg-accent p-2 sm:w-38">
                  <Image src={getTeethImage(`${slug} ${title}`)} alt="" sizes="150px" className="h-auto w-full" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <h2 className="text-xl leading-snug font-semibold tracking-tight wrap-break-word">{title}</h2>
                  <p className="mt-1 font-medium">{priceRange}</p>
                  <p className="text-mute">{duration}</p>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                    <Chip tone={isHidden ? "calm" : "good"}>{isHidden ? "Hidden" : "Visible"}</Chip>
                    <button
                      type="button"
                      aria-label={`Edit ${title}`}
                      onClick={() => setEditing(treatment)}
                      className="site-button site-button-sm bg-pale"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {editing && (
        <Drawer
          title={editing === "new" ? "Add a treatment" : "Edit treatment"}
          onClose={() => setEditing(null)}
        >
          <TreatmentForm
            treatment={editing === "new" ? undefined : editing}
            onClose={() => setEditing(null)}
          />
        </Drawer>
      )}
    </>
  );
}
