"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import Image from "next/image";
import Chip from "@/src/components/admin/Chip";
import Drawer from "@/src/components/admin/Drawer";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import Pager from "@/src/components/admin/Pager";
import { usePageNumber } from "@/src/hooks/usePageNumber";
import TreatmentForm from "@/src/components/admin/TreatmentForm";
import { useGetTreatmentsQuery } from "@/src/redux/features/services/servicesApi";
import type { Treatment } from "@/src/lib/adminTypes";
import { getTeethImage } from "@/src/lib/treatments";

export default function TreatmentsPage() {
  const { page, openPage } = usePageNumber();
  const { data, currentData, isError, refetch } = useGetTreatmentsQuery(page);
  const treatments = data?.items;
  const [editing, setEditing] = useState<Treatment | "new" | null>(null);

  return (
    <>
      <PageHeader title="Treatments" subtitle="These show on the website and in booking">
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="site-button site-button-sm bg-accent text-white"
        >
          <Plus size={18} aria-hidden="true" /> Add treatment
        </button>
      </PageHeader>
      {!treatments?.length ? (
        <ListState
          isError={isError}
          onRetry={refetch}
          empty={treatments && "Add your first treatment. Patients can book it right away."}
        />
      ) : (
        <ul aria-busy={!currentData} className="grid gap-4 xl:grid-cols-2">
          {treatments.map((treatment) => {
            const { _id, slug, title, priceRange, duration, status } = treatment;
            const isHidden = status === "inactive";
            return (
              <li key={_id} className="admin-panel group flex gap-4 p-4 max-[380px]:flex-col sm:gap-5">
                <div className="flex w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-radial-[at_50%_25%] from-pale to-seafoam p-2 max-[380px]:w-full sm:w-38">
                  <Image src={getTeethImage(`${slug} ${title}`)} alt="" sizes="150px" className="h-auto w-full max-w-38 drop-shadow-md transition-transform duration-700 ease-out-quint motion-safe:group-hover:scale-105" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <h2 className="text-xl leading-snug font-semibold tracking-tight wrap-break-word">{title}</h2>
                  <p className="mt-1 font-medium">{priceRange}</p>
                  <p className="text-mute">{duration}</p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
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
      <Pager list={data} label="treatments" onOpen={openPage} />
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
