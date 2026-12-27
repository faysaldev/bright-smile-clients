"use client";

import { Plus } from "lucide-react";
import { useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import ConfirmButton from "@/src/components/admin/ConfirmButton";
import Drawer from "@/src/components/admin/Drawer";
import Filters from "@/src/components/admin/Filters";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import Pager from "@/src/components/admin/Pager";
import { useDelayed } from "@/src/hooks/useDelayed";
import { usePageNumber } from "@/src/hooks/usePageNumber";
import CareIcon from "@/src/components/care/CareIcon";
import ListItemForm from "@/src/components/care/ListItemForm";
import {
  useDeleteListItemsMutation,
  useGetListPageQuery,
  useGetMedicalTestsQuery,
  useGetMedicinesQuery,
  useLazyGetListIdsQuery,
} from "@/src/redux/features/catalog/catalogApi";
import type { MedicalTest, Medicine } from "@/src/lib/careTypes";
import { formatMedicine, formatPriority } from "@/src/lib/doses";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { LISTS, type ListType } from "@/src/lib/importList";
import { getGroup, isMedicine } from "@/src/lib/searchList";

const TABS = ["Medicines", "Tests"] as const;
const BY_DOCTORS = "Added by doctors";
// The server takes this many at a time
const DELETE_AT_ONCE = 1000;

type Item = Medicine | MedicalTest;

const NO_ITEMS: Item[] = [];

const getName = (item: Item) => (isMedicine(item) ? formatMedicine(item) : item.name);

export default function MedicinesPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Medicines");
  const { startAgain } = usePageNumber();
  // The other list starts fresh, with its own search and nothing selected
  return (
    <CatalogList
      key={tab}
      tab={tab}
      onTab={(next) => {
        setTab(next);
        startAgain();
      }}
    />
  );
}

function CatalogList({ tab, onTab }: { tab: (typeof TABS)[number]; onTab: (tab: (typeof TABS)[number]) => void }) {
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("");
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [editing, setEditing] = useState<Item | "new" | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  // Counts the searches, so ids that arrive after a new one are not selected
  const searches = useRef(0);
  const type: ListType = tab === "Medicines" ? "medicines" : "tests";
  const { one, many } = LISTS[type];

  const text = useDelayed(search.trim());
  const { page, openPage, startAgain } = usePageNumber();
  const filter = {
    ...(text && { search: text }),
    ...(group === BY_DOCTORS ? { byDoctors: true } : group && { group }),
  };
  const { data, currentData, isError, refetch } = useGetListPageQuery(
    { type, page, ...filter },
    { refetchOnMountOrArgChange: true },
  );
  const [getIds, { isFetching: isSelecting }] = useLazyGetListIdsQuery();
  const [remove] = useDeleteListItemsMutation();

  const items = data?.items;
  const total = data?.total ?? 0;
  const isAll = selected.size > 0 && selected.size === total;
  // What is on the screen is not yet what the search asks for
  const isChanging = search.trim() !== text || !currentData;
  const isLocked = isChanging || isSelecting || isDeleting;
  const count = (number: number) => `${number.toLocaleString("en-US")} ${number === 1 ? one : many}`;

  /** Another part of the list starts at the top, with nothing selected. */
  const startOver = () => {
    searches.current += 1;
    startAgain();
    setSelected(new Set());
  };

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (!next.delete(id)) next.add(id);
    setSelected(next);
  };

  const toggleAll = async () => {
    if (isAll) return setSelected(new Set());
    const current = searches.current;
    try {
      const ids = await getIds({ type, ...filter }).unwrap();
      if (current === searches.current) setSelected(new Set(ids));
    } catch (error) {
      toast.error(getErrorMessage(error, "Nothing was selected. Please try again."));
    }
  };

  const deleteChosen = async () => {
    const ids = [...selected];
    let deleted = 0;
    setIsDeleting(true);
    try {
      for (let at = 0; at < ids.length; at += DELETE_AT_ONCE) {
        deleted += (await remove({ type, ids: ids.slice(at, at + DELETE_AT_ONCE) }).unwrap()).deleted;
      }
      toast.success(`${count(deleted)} deleted`);
      startOver();
    } catch (error) {
      toast.error(`${count(deleted)} deleted, then it stopped. ${getErrorMessage(error, "Please try again.")}`);
    }
    setIsDeleting(false);
  };

  return (
    <>
      <PageHeader title="Medicines and tests" subtitle="Every doctor searches this list when they write a prescription">
        <button type="button" onClick={() => setEditing("new")} className="site-button site-button-sm bg-white">
          <Plus size={18} aria-hidden="true" /> Add a {one}
        </button>
        <Link href="/dashboard/medicines/import" className="site-button site-button-sm bg-accent text-white">
          <CareIcon name="upload" size={18} />
          Import
        </Link>
      </PageHeader>
      <Filters
        label="List"
        options={TABS}
        value={tab}
        onChange={(next) => next !== tab && onTab(next)}
        search={search}
        onSearch={(value) => {
          setSearch(value);
          startOver();
        }}
        searchLabel={type === "medicines" ? "Brand, generic or company" : "Search tests"}
      />
      {!!data?.listTotal && (
        <div className="mb-4 flex min-h-12 flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
              <input
                type="checkbox"
                className="admin-check"
                checked={isAll}
                ref={(box) => {
                  if (box) box.indeterminate = selected.size > 0 && !isAll;
                }}
                disabled={!total || isLocked}
                onChange={toggleAll}
              />
              Select all {count(total)}
            </label>
            {isDeleting ? (
              <p role="status" className="text-mute">Deleting</p>
            ) : (
              selected.size > 0 && (
                <ConfirmButton
                  key={selected.size}
                  label={`Delete ${count(selected.size)}`}
                  confirmLabel={`Yes, delete ${count(selected.size)} for good`}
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
              startOver();
            }}
            className="field w-full sm:w-75"
          >
            <option value="">{type === "medicines" ? "All categories" : "All groups"}</option>
            {type === "medicines" && <option>{BY_DOCTORS}</option>}
            {data.groups.map((option) => <option key={option}>{option}</option>)}
          </select>
        </div>
      )}
      {!items?.length ? (
        <ListState
          isError={isError}
          onRetry={refetch}
          empty={
            data &&
            (data.listTotal
              ? "Nothing matches this search."
              : `There are no ${many} yet. Tap Import and choose your CSV file, or add the first one.`)
          }
        />
      ) : (
        <div aria-busy={isChanging} className="admin-panel overflow-hidden">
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
              {items.map((item) => {
                const cells = isMedicine(item)
                  ? [item.form, item.manufacturer]
                  : [item.category.charAt(0) + item.category.slice(1).toLowerCase(), item.purpose];
                return (
                  <tr key={item._id} className={selected.has(item._id) ? "bg-foam" : undefined}>
                    <td>
                      <label className="flex min-h-11 cursor-pointer items-start gap-3.5">
                        <input
                          type="checkbox"
                          className="admin-check mt-0.5"
                          checked={selected.has(item._id)}
                          disabled={isLocked}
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
      <Pager list={data} label={many} onOpen={openPage} />
      {editing && (
        <Drawer title={editing === "new" ? `Add a ${one}` : `Edit ${one}`} onClose={() => setEditing(null)}>
          <ItemForm
            type={type}
            item={editing === "new" ? undefined : editing}
            onSaved={() => setEditing(null)}
          />
        </Drawer>
      )}
    </>
  );
}

/** Loads the whole list only now, to offer what is already in use. */
function ItemForm(props: Omit<React.ComponentProps<typeof ListItemForm>, "items">) {
  const isMedicines = props.type === "medicines";
  const medicines = useGetMedicinesQuery(undefined, { skip: !isMedicines, refetchOnMountOrArgChange: 60 });
  const tests = useGetMedicalTestsQuery(undefined, { skip: isMedicines, refetchOnMountOrArgChange: 60 });
  return <ListItemForm {...props} items={(isMedicines ? medicines.data : tests.data) ?? NO_ITEMS} />;
}
