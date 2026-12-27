"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import FormError from "@/src/components/admin/FormError";
import PageHeader from "@/src/components/admin/PageHeader";
import CareIcon from "@/src/components/care/CareIcon";
import { useImportListMutation } from "@/src/redux/features/catalog/catalogApi";
import { getErrorMessage } from "@/src/lib/errorMessage";
import {
  checkRows,
  type ImportRow,
  LISTS,
  type ListType,
  matchColumns,
} from "@/src/lib/importList";
import { cn } from "@/src/lib/utils";

const CHUNK = 300;
const SHOWN = 30;

/** Shows what an Excel list would add, so mistakes are fixed before saving. */
export default function ImportCheck({
  type,
  file,
  existing,
  onCancel,
}: {
  type: ListType;
  file: { name: string; rows: string[][] };
  existing: object[];
  onCancel: () => void;
}) {
  const router = useRouter();
  const { one, many, fields } = LISTS[type];
  const titles = file.rows[0];
  const [columns, setColumns] = useState(() => matchColumns(type, titles));
  const [fixes, setFixes] = useState<Record<number, Record<string, string>>>({});
  const [replacing, setReplacing] = useState<number[]>([]);
  const [limit, setLimit] = useState(SHOWN);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [importList] = useImportListMutation();
  // The list as it was at the start, so rows keep their state while saving
  const [listed] = useState(existing);

  const checked = useMemo(
    () => checkRows({ type, rows: file.rows.slice(1), columns, fixes, existing: listed }),
    [type, file.rows, columns, fixes, listed],
  );
  const withState = (state: ImportRow["state"]) => checked.filter((row) => row.state === state);
  const ready = withState("ready");
  const known = [...withState("listed"), ...withState("repeated")];
  const isUsed = ({ row, state }: ImportRow) =>
    state === "ready" || (state === "listed" && replacing.includes(row));
  const using = checked.filter(isUsed);
  // Rows with a mistake stay here after the fix, so nothing jumps while typing
  const toLookAt = checked.filter(({ problems, state }) => problems.length || state !== "ready");

  const fix = (row: number, name: string, value: string) =>
    setFixes({ ...fixes, [row]: { ...fixes[row], [name]: value } });

  const save = async () => {
    setError("");
    let saved = 0;
    const total = { added: 0, updated: 0 };
    setProgress(0);
    try {
      while (saved < using.length) {
        const items = using.slice(saved, saved + CHUNK).map(({ values, state }) => ({
          ...values,
          ...(state === "listed" && { replace: true }),
        }));
        const { added, updated } = await importList({ type, items }).unwrap();
        total.added += added;
        total.updated += updated;
        saved += items.length;
        setProgress(saved);
      }
      toast.success(
        `${total.added} ${total.added === 1 ? one : many} added${total.updated ? `, ${total.updated} updated` : ""}`,
      );
      router.push("/admin-access/medicines");
    } catch (failure) {
      const message = getErrorMessage(failure, "The import stopped. Check your connection.");
      setError(
        saved
          ? `${message} ${saved} of ${using.length} are saved. Import again to add the rest, nothing is added twice.`
          : message,
      );
      setProgress(null);
    }
  };

  const isSaving = progress !== null;

  return (
    <>
      <PageHeader
        title="Check your list"
        subtitle={`${file.name}, ${checked.length} ${checked.length === 1 ? "row" : "rows"}. Nothing is saved until you import.`}
      >
        <button type="button" disabled={isSaving} onClick={onCancel} className="site-button site-button-sm bg-white">
          Choose another file
        </button>
        <button
          type="button"
          disabled={isSaving || !using.length}
          onClick={save}
          className="site-button site-button-sm bg-accent text-white"
        >
          {isSaving
            ? `Saving ${progress} of ${using.length}`
            : `Import ${using.length} ${using.length === 1 ? one : many}`}
        </button>
      </PageHeader>
      <div className="flex flex-col gap-5">
        <FormError message={error} />
        <ul aria-live="polite" className="grid gap-4 sm:grid-cols-3">
          <Count number={ready.length} label="ready to import" className="bg-foam" />
          <Count number={withState("fix").length} label="need a small fix" className="bg-amber text-brown" />
          <Count number={known.length} label="already listed or repeated" className="bg-white" />
        </ul>
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <section className="admin-panel p-6">
            <h2 className="admin-heading">Your columns</h2>
            <p className="mt-1 mb-4 text-sm text-mute">We matched them by title. Change any that are wrong.</p>
            <ul>
              {fields.map(({ name, label, isOptional }) => (
                <li key={name}>
                  <label className="grid grid-cols-[minmax(0,2fr)_20px_minmax(0,3fr)] items-center gap-3 border-t py-2.5 text-[15px]">
                    {label}
                    <span className="text-mute"><CareIcon name="arrow" size={20} /></span>
                    <select
                      value={columns[name]}
                      onChange={(event) => setColumns({ ...columns, [name]: Number(event.target.value) })}
                      className="field"
                    >
                      <option value={-1}>{isOptional ? "Leave out" : "Not in my file"}</option>
                      {titles.map((title, index) => (
                        <option key={index} value={index}>{title || `Column ${index + 1}`}</option>
                      ))}
                    </select>
                  </label>
                </li>
              ))}
            </ul>
          </section>
          <section className="admin-panel p-6">
            <h2 className="admin-heading">Rows to look at</h2>
            {toLookAt.length === 0 ? (
              <p className="mt-2 text-mute">Every row is ready. Press import to save them.</p>
            ) : (
              <>
                <p className="mt-1 mb-4 text-sm text-mute">Fix them here, or import the rest and leave these out.</p>
                <ul>
                  {toLookAt.slice(0, limit).map((row) => (
                    <RowToFix
                      key={row.row}
                      row={row}
                      isReplacing={replacing.includes(row.row)}
                      onFix={(name, value) => fix(row.row, name, value)}
                      onReplace={(isNew) =>
                        setReplacing(isNew ? [...replacing, row.row] : replacing.filter((other) => other !== row.row))
                      }
                    />
                  ))}
                </ul>
                {toLookAt.length > limit && (
                  <button type="button" onClick={() => setLimit(limit + SHOWN)} className="site-button site-button-sm mt-4 bg-pale">
                    Show more rows, {toLookAt.length - limit} left
                  </button>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function Count({ number, label, className }: { number: number; label: string; className: string }) {
  return (
    <li className={cn("rounded-[18px] px-6 py-5", className)}>
      <strong className="block text-[2.75rem] leading-none font-medium tracking-tighter tabular-nums">{number}</strong>
      <span className="mt-2 block text-[15px]">{label}</span>
    </li>
  );
}

function RowToFix({
  row: { row, values, problems, state, repeats },
  isReplacing,
  onFix,
  onReplace,
}: {
  row: ImportRow;
  isReplacing: boolean;
  onFix: (name: string, value: string) => void;
  onReplace: (isNew: boolean) => void;
}) {
  const name = values.name || `Row ${row}`;
  const isDone = state === "ready" && problems.length > 0;
  return (
    <li className="grid gap-x-5 gap-y-3 border-t py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
      <div>
        <p className="font-semibold wrap-break-word">
          {name} {values.strength}
        </p>
        <p className="mt-0.5 text-sm">
          {values.name && <span className="text-mute">Row {row}. </span>}
          {isDone ? (
            <span className="font-medium text-pine">Fixed</span>
          ) : (
            <span className="font-medium text-wine">
              {state === "repeated"
                ? `Same as row ${repeats}, so it is left out`
                : state === "listed"
                  ? "Already in your list"
                  : problems.map(({ text }) => text).join(". ")}
            </span>
          )}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        {problems.map(({ field }) =>
          field.options ? (
            <select
              key={field.name}
              aria-label={`${field.label} for ${name}`}
              value={field.options.includes(values[field.name]) ? values[field.name] : ""}
              onChange={(event) => onFix(field.name, event.target.value)}
              className="field"
            >
              <option value="" disabled>Choose the {field.label.toLowerCase()}</option>
              {field.options.map((option) => <option key={option}>{option}</option>)}
            </select>
          ) : (
            <input
              key={field.name}
              aria-label={`${field.label} for ${name}`}
              placeholder={field.placeholder ?? field.label}
              maxLength={field.max}
              value={values[field.name]}
              onChange={(event) => onFix(field.name, event.target.value)}
              className="field"
            />
          ),
        )}
        {state === "listed" && (
          <select
            aria-label={`What to do with ${name}`}
            value={isReplacing ? "new" : "mine"}
            onChange={(event) => onReplace(event.target.value === "new")}
            className="field"
          >
            <option value="mine">Keep mine</option>
            <option value="new">Use the new one</option>
          </select>
        )}
      </div>
    </li>
  );
}
