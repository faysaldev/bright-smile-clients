"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import ConfirmButton from "@/src/components/admin/ConfirmButton";
import Drawer from "@/src/components/admin/Drawer";
import Filters from "@/src/components/admin/Filters";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import CareIcon from "@/src/components/care/CareIcon";
import ListItemForm from "@/src/components/care/ListItemForm";
import {
  useDeleteListItemsMutation,
  useGetMedicalTestsQuery,
  useGetMedicinesQuery,
} from "@/src/redux/features/catalog/catalogApi";
import type { MedicalTest, Medicine } from "@/src/lib/careTypes";
import { formatMedicine, formatPriority } from "@/src/lib/doses";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { LISTS, type ListType } from "@/src/lib/importList";
import { getGroup, getValues, isMedicine, searchList } from "@/src/lib/searchList";

const TABS = ["Medicines", "Tests"] as const;
const ROWS = 50;
const BY_DOCTORS = "Added by doctors";
// The server takes this many at a time
const DELETE_AT_ONCE = 1000;

type Item = Medicine | MedicalTest;

const getName = (item: Item) => (isMedicine(item) ? formatMedicine(item) : item.name);

export default function MedicinesPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Medicines");
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("");
  const [rows, setRows] = useState(ROWS);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [editing, setEditing] = useState<Item | "new" | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const type: ListType = tab === "Medicines" ? "medicines" : "tests";
  const { one, many } = LISTS[type];

  const medicines = useGetMedicinesQuery(undefined, { refetchOnMountOrArgChange: 60 });
  const tests = useGetMedicalTestsQuery(undefined, { refetchOnMountOrArgChange: 60 });
  const { data, isError, refetch } = type === "medicines" ? medicines : tests;
  const items = data as Item[] | undefined;
  const [remove] = useDeleteListItemsMutation();

  const shown =
    items &&
    searchList(
      items.filter(
        (item) =>
          !group ||
          (group === BY_DOCTORS ? isMedicine(item) && !!item.addedBy : getGroup(item) === group),
      ),
      search,
    );
  // Never more than what is in the list right now
  const chosen = shown?.filter(({ _id }) => selected.has(_id)) ?? [];
  const isAll = chosen.length > 0 && chosen.length === shown?.length;
  const count = (number: number) => `${number.toLocaleString("en-US")} ${number === 1 ? one : many}`;

  /** Another part of the list starts at the top, with nothing selected. */
  const startAgain = () => {
    setRows(ROWS);
    setSelected(new Set());
  };

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (!next.delete(id)) next.add(id);
    setSelected(next);
  };

  const deleteChosen = async () => {
    const ids = chosen.map(({ _id }) => _id);
    let deleted = 0;
    setIsDeleting(true);
    try {
      for (let at = 0; at < ids.length; at += DELETE_AT_ONCE) {
        deleted += (await remove({ type, ids: ids.slice(at, at + DELETE_AT_ONCE) }).unwrap()).deleted;
      }
      toast.success(`${count(deleted)} deleted`);
      startAgain();
    } catch (error) {
      toast.error(`${count(deleted)} deleted, then it stopped. ${getErrorMessage(error, "Please try again.")}`);
    }
    setIsDeleting(false);
  };

  return (
    <>
      <PageHeader title="Medicines and tests" subtitle="Every doctor searches this list when they write a prescription">
        <button type="button" disabled={!items} onClick={() => setEditing("new")} className="site-button site-button-sm bg-white">
          <Plus size={18} aria-hidden="true" /> Add a {one}
        </button>
        <Link href="/admin-access/medicines/import" className="site-button site-button-sm bg-accent text-white">
          <CareIcon name="upload" size={18} />
          Import
        </Link>
      </PageHeader>
      <Filters
        label="List"
        options={TABS}
        value={tab}
        onChange={(value) => {
          setTab(value);
          setSearch("");
          setGroup("");
          startAgain();
        }}
        search={search}
        onSearch={(value) => {
          setSearch(value);
          startAgain();
        }}
        searchLabel={type === "medicines" ? "Brand, generic or company" : "Search tests"}
      />
      {!!items?.length && (
        <div className="mb-4 flex min-h-12 flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
              <input
                type="checkbox"
                className="admin-check"
                checked={isAll}
                ref={(box) => {
                  if (box) box.indeterminate = chosen.length > 0 && !isAll;
                }}
                disabled={!shown?.length || isDeleting}
                onChange={() => setSelected(new Set(isAll ? [] : shown?.map(({ _id }) => _id)))}
              />
              Select all {count(shown?.length ?? 0)}
            </label>
            {isDeleting ? (
              <p role="status" className="text-mute">Deleting</p>
            ) : (
              chosen.length > 0 && (
                <ConfirmButton
                  key={chosen.length}
                  label={`Delete ${count(chosen.length)}`}
                  confirmLabel={`Yes, delete ${count(chosen.length)} for good`}
                  onConfirm={deleteChosen}
                  className="site-button site-button-sm bg-rose text-wine"
                />
              )
            )}
          </div>
          <select
            aria-label={type === "medicines" ? "Category" : "Group"}
            value={group}
            onChange={(event) => {
              setGroup(event.target.value);
              startAgain();
            }}
            className="field w-full sm:w-75"
          >
            <option value="">{type === "medicines" ? "All categories" : "All groups"}</option>
            {type === "medicines" && <option>{BY_DOCTORS}</option>}
            {getValues(items, getGroup).map((option) => <option key={option}>{option}</option>)}
          </select>
        </div>
      )}
      {!shown?.length ? (
        <ListState
          isError={isError && !items}
          onRetry={refetch}
          empty={
            shown &&
            (items?.length
              ? "Nothing matches this search."
              : `There are no ${many} yet. Tap Import and choose your CSV file, or add the first one.`)
          }
        />
      ) : (
        <div className="admin-panel overflow-hidden">
          <table className="admin-table">
            <caption className="sr-only">{tab}</caption>
            <thead>
              <tr>
                {(type === "medicines"
                  ? ["Medicine", "Form", "Company", "Category"]
                  : ["Test", "Kind", "Used for", "Group"]
                ).map((title, index) => (
                  <th key={title} scope="col" className={index ? undefined : "w-[34%]"}>{title}</th>
                ))}
                <th scope="col" className="w-24"><span className="sr-only">Change</span></th>
              </tr>
            </thead>
            <tbody>
              {shown.slice(0, rows).map((item) => {
                const cells = isMedicine(item)
                  ? [item.form, item.manufacturer]
                  : [item.category.charAt(0) + item.category.slice(1).toLowerCase(), item.purpose];
                return (
                  <tr key={item._id} className={selected.has(item._id) ? "bg-foam" : undefined}>
                    <td>
                      <label className="flex cursor-pointer items-start gap-3.5">
                        <input
                          type="checkbox"
                          className="admin-check mt-0.5"
                          checked={selected.has(item._id)}
                          disabled={isDeleting}
                          onChange={() => toggle(item._id)}
                        />
                        <span className="min-w-0 wrap-break-word">
                          <strong className="font-semibold">{getName(item)}</strong>
                          {isMedicine(item) && <span className="block text-mute">{item.generic}</span>}
                          {isMedicine(item) && item.addedBy && (
                            <span className="chip mt-1.5 bg-foam whitespace-normal">Added by {item.addedBy}</span>
                          )}
                        </span>
                      </label>
                    </td>
                    {cells.map((cell, index) => <td key={index}>{cell}</td>)}
                    <td>
                      {getGroup(item)}
                      {item.priority && <span className="block text-sm text-mute">{formatPriority(item.priority)}</span>}
                    </td>
                    <td className="max-xl:ml-auto">
                      <button type="button" aria-label={`Edit ${getName(item)}`} onClick={() => setEditing(item)} className="text-button">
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
      {editing && items && (
        <Drawer title={editing === "new" ? `Add a ${one}` : `Edit ${one}`} onClose={() => setEditing(null)}>
          <ListItemForm
            type={type}
            item={editing === "new" ? undefined : editing}
            items={items}
            onSaved={() => setEditing(null)}
          />
        </Drawer>
      )}
    </>
  );
}
