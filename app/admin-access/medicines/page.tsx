"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import Drawer from "@/src/components/admin/Drawer";
import Filters from "@/src/components/admin/Filters";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import CareIcon from "@/src/components/care/CareIcon";
import ListItemForm from "@/src/components/care/ListItemForm";
import Switch from "@/src/components/care/Switch";
import {
  useGetMedicalTestsQuery,
  useGetMedicinesQuery,
  useSaveListItemMutation,
} from "@/src/redux/features/catalog/catalogApi";
import type { MedicalTest, Medicine } from "@/src/lib/careTypes";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { LISTS, type ListType } from "@/src/lib/importList";

const TABS = ["Medicines", "Tests"] as const;
const ROWS = 50;

const isMedicine = (item: Medicine | MedicalTest): item is Medicine => "strength" in item;

export default function MedicinesPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Medicines");
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState(ROWS);
  const [editing, setEditing] = useState<Medicine | MedicalTest | "new" | null>(null);
  const type: ListType = tab === "Medicines" ? "medicines" : "tests";
  const { one, many } = LISTS[type];

  const medicines = useGetMedicinesQuery();
  const tests = useGetMedicalTestsQuery();
  const { data: items, isError, refetch } = type === "medicines" ? medicines : tests;
  const [save, { isLoading }] = useSaveListItemMutation();

  const text = search.trim().toLowerCase();
  const shown = (items as (Medicine | MedicalTest)[] | undefined)?.filter((item) =>
    (isMedicine(item)
      ? [item.name, item.strength, item.group]
      : [item.name, item.kind, item.place]
    ).some((value) => value.toLowerCase().includes(text)),
  );
  const groups = [...new Set(medicines.data?.map(({ group }) => group))].sort();

  const toggle = async ({ _id, name, isActive }: Medicine | MedicalTest) => {
    try {
      await save({ type, id: _id, data: { isActive: !isActive } }).unwrap();
      toast.success(isActive ? `${name} is hidden from doctors` : `Doctors can use ${name}`);
    } catch (error) {
      toast.error(getErrorMessage(error, "This did not change. Please try again."));
    }
  };

  return (
    <>
      <PageHeader title="Medicines and tests" subtitle="Every doctor searches this list when they write a prescription">
        <button type="button" onClick={() => setEditing("new")} className="site-button site-button-sm bg-white">
          Add a {one}
        </button>
        <Link href={`/admin-access/medicines/import?list=${type}`} className="site-button site-button-sm bg-accent text-white">
          <CareIcon name="upload" size={18} />
          Import {many}
        </Link>
      </PageHeader>
      <Filters
        label="List"
        options={TABS}
        value={tab}
        onChange={(value) => {
          setTab(value);
          setSearch("");
          setRows(ROWS);
        }}
        search={search}
        onSearch={setSearch}
        searchLabel={type === "medicines" ? "Search by name or group" : "Search tests"}
      />
      {!shown?.length ? (
        <ListState
          isError={isError}
          onRetry={refetch}
          empty={
            shown &&
            (items?.length
              ? "Nothing matches this search."
              : `There are no ${many} yet. Import your Excel list, or add the first one.`)
          }
        />
      ) : (
        <div className="admin-panel overflow-hidden">
          <table className="admin-table">
            <caption className="sr-only">{tab}</caption>
            <thead>
              <tr>
                <th scope="col">{type === "medicines" ? "Medicine" : "Test"}</th>
                <th scope="col" className="w-36">{type === "medicines" ? "Strength" : "Kind"}</th>
                <th scope="col" className="w-36">{type === "medicines" ? "Form" : "Where"}</th>
                <th scope="col">{type === "medicines" ? "Group" : "How to prepare"}</th>
                <th scope="col" className="w-36">For doctors</th>
                <th scope="col" className="w-24"><span className="sr-only">Change</span></th>
              </tr>
            </thead>
            <tbody>
              {shown.slice(0, rows).map((item) => {
                const cells = isMedicine(item)
                  ? [item.strength, item.form, item.group]
                  : [item.kind, item.place, item.preparation || "Nothing special"];
                return (
                  <tr key={item._id}>
                    <td><strong className="font-semibold">{item.name}</strong></td>
                    {cells.map((cell, index) => <td key={index}>{cell}</td>)}
                    <td>
                      <Switch
                        isOn={item.isActive}
                        label={`Doctors can use ${item.name}${isMedicine(item) ? ` ${item.strength} ${item.form}` : ""}`}
                        disabled={isLoading}
                        onClick={() => toggle(item)}
                      >
                        {item.isActive ? "In use" : "Hidden"}
                      </Switch>
                    </td>
                    <td>
                      <button type="button" aria-label={`Edit ${item.name}`} onClick={() => setEditing(item)} className="text-button">
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {!!shown && shown.length > rows && (
        <button type="button" onClick={() => setRows(rows + ROWS)} className="site-button site-button-sm mt-4 bg-white">
          Show more {many}
        </button>
      )}
      {editing && (
        <Drawer title={editing === "new" ? `Add a ${one}` : `Edit ${one}`} onClose={() => setEditing(null)}>
          <ListItemForm
            type={type}
            item={editing === "new" ? undefined : editing}
            groups={groups}
            onClose={() => setEditing(null)}
          />
        </Drawer>
      )}
    </>
  );
}
