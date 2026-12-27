"use client";

import { useRef } from "react";
import CareIcon, { getFormIcon } from "@/src/components/care/CareIcon";
import DoseEditor from "@/src/components/care/DoseEditor";
import type { DraftMedicine, Medicine } from "@/src/lib/careTypes";
import { describeDoseAndDays, describeMedicine, formatMedicine, getMissing } from "@/src/lib/doses";
import { cn } from "@/src/lib/utils";

/** The allergy a doctor has not accepted yet, or empty. */
export const getOpenAllergy = (item: DraftMedicine, medicines: Medicine[]) => {
  const allergy = medicines.find(({ _id }) => _id === item.medicineId)?.allergy;
  return allergy && allergy !== item.acceptedAllergy ? allergy : "";
};

/** The chosen medicines. One of them is open for changes at a time. */
export default function MedicineList({
  items,
  medicines,
  openId,
  onOpen,
  onChange,
}: {
  items: DraftMedicine[];
  /** The clinic list, for allergy warnings and cautions */
  medicines: Medicine[];
  openId: string | null;
  onOpen: (id: string | null) => void;
  onChange: (items: DraftMedicine[]) => void;
}) {
  const list = useRef<HTMLUListElement>(null);

  // The button that was pressed is gone, so the focus needs a new place
  const focusRow = (id: string) =>
    list.current?.querySelector<HTMLElement>(`[data-row="${id}"]`)?.focus();
  const update = (id: string, changes: Partial<DraftMedicine>) =>
    onChange(items.map((item) => (item.medicineId === id ? { ...item, ...changes } : item)));
  const remove = (id: string) => {
    onChange(items.filter(({ medicineId }) => medicineId !== id));
    onOpen(null);
    list.current?.focus();
  };

  return (
    <ul ref={list} tabIndex={-1} aria-label="Chosen medicines" className="outline-none">
      {items.map((item) => {
        const { medicineId: id, form } = item;
        const isOpen = id === openId;
        const missing = getMissing(item);
        const allergy = getOpenAllergy(item, medicines);
        const caution = isOpen && medicines.find(({ _id }) => _id === id)?.caution;
        return (
          <li key={id} className="flex flex-col gap-4.5 border-t py-4">
            <button
              type="button"
              data-row={id}
              aria-expanded={isOpen}
              onClick={() => onOpen(isOpen ? null : id)}
              className="flex w-full items-center gap-3.5 rounded-xl text-left"
            >
              <span className={cn("flex size-13 shrink-0 items-center justify-center rounded-[14px]", allergy ? "bg-rose text-wine" : "bg-foam text-accent")}>
                <CareIcon name={getFormIcon(form)} size={26} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[19px] leading-snug font-medium tracking-tight wrap-break-word">{formatMedicine(item)}</span>
                {isOpen ? (
                  <span className="mt-0.5 block text-[15px] text-mute">{describeMedicine(item)}</span>
                ) : (
                  <span className={cn("mt-0.5 block text-[15px]", missing ? "font-medium text-wine" : "text-mute")}>
                    {missing || describeDoseAndDays(item)}
                  </span>
                )}
              </span>
              {!isOpen && <span className="text-accent"><CareIcon name="edit" /></span>}
            </button>
            {allergy && (
              <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-rose p-4 text-wine">
                <p className="font-medium">This patient is allergic to {allergy.toLowerCase()}.</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => remove(id)} className="site-button site-button-sm bg-wine text-white">Remove it</button>
                  <button type="button" onClick={() => update(id, { acceptedAllergy: allergy })} className="site-button site-button-sm border-[1.5px] border-wine">
                    Keep it anyway
                  </button>
                </div>
              </div>
            )}
            {caution && <p className="rounded-2xl bg-amber p-4 text-brown"><strong className="font-semibold">Caution.</strong> {caution}</p>}
            {isOpen && (
              <DoseEditor
                medicine={item}
                onChange={(changes) => update(id, changes)}
                onRemove={() => remove(id)}
                onDone={() => {
                  onOpen(null);
                  focusRow(id);
                }}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
