"use client";

import { useState } from "react";
import Link from "next/link";
import PageHeader from "@/src/components/admin/PageHeader";
import CareIcon from "@/src/components/care/CareIcon";
import {
  type ImportResult,
  useImportListMutation,
} from "@/src/redux/features/catalog/catalogApi";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { LISTS, type ListType, type ReadList, readList } from "@/src/lib/importList";
import { cn } from "@/src/lib/utils";

const ROWS_AT_ONCE = 1000;
const SKIPPED_SHOWN = 20;

interface FileState extends ImportResult {
  name: string;
  type?: ListType;
  total: number;
  skipped: ReadList["skipped"];
  isDone: boolean;
  error: string;
}

const format = (number: number, type: ListType) =>
  `${number.toLocaleString("en-US")} ${number === 1 ? LISTS[type].one : LISTS[type].many}`;

export default function ImportPage() {
  const [files, setFiles] = useState<FileState[]>([]);
  const [isBusy, setIsBusy] = useState(false);
  const [isOver, setIsOver] = useState(false);
  const [importRows] = useImportListMutation();

  const importFile = async (file: File) => {
    const state: FileState = { name: file.name, total: 0, added: 0, updated: 0, same: 0, skipped: [], isDone: false, error: "" };
    const show = () => setFiles((all) => [...all.slice(0, -1), { ...state }]);
    setFiles((all) => [...all, { ...state }]);
    try {
      const { type, items, skipped } = await readList(file);
      Object.assign(state, { type, total: items.length, skipped });
      show();
      for (let at = 0; at < items.length; at += ROWS_AT_ONCE) {
        const result = await importRows({ type, items: items.slice(at, at + ROWS_AT_ONCE) }).unwrap();
        state.added += result.added;
        state.updated += result.updated;
        state.same += result.same;
        show();
      }
      state.isDone = true;
    } catch (failure) {
      state.error =
        failure instanceof Error
          ? failure.message
          : `${getErrorMessage(failure, "The import stopped. Check your connection.")} You can import the same file again, nothing is added twice.`;
    }
    show();
  };

  const start = async (chosen: File[]) => {
    if (isBusy || !chosen.length) return;
    setIsBusy(true);
    setFiles([]);
    for (const file of chosen) await importFile(file);
    setIsBusy(false);
  };

  return (
    <>
      <PageHeader title="Import medicines and tests" subtitle="Choose your CSV file and everything in it is added">
        <Link href="/dashboard/medicines" className="site-button site-button-sm bg-white">Back to the list</Link>
      </PageHeader>
      <div className="flex max-w-3xl flex-col gap-4">
        <section
          aria-label="Choose a file"
          onDragOver={(event) => {
            event.preventDefault();
            setIsOver(true);
          }}
          onDragLeave={() => setIsOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsOver(false);
            start([...event.dataTransfer.files]);
          }}
          className={cn(
            "flex flex-col items-center gap-5 rounded-3xl border-2 border-dashed border-accent px-6 py-14 text-center transition-colors duration-300",
            isOver ? "bg-seafoam" : "bg-white hover:bg-pale",
          )}
        >
          <span className="flex size-16 items-center justify-center rounded-[20px] bg-foam text-accent">
            <CareIcon name="upload" size={30} />
          </span>
          <div>
            <h2 className="admin-heading">Drop your files here</h2>
            <p className="mt-2 text-mute text-balance">
              CSV or Excel. We see by the column titles whether it holds medicines or tests, and you can choose both at once.
            </p>
          </div>
          <label
            className={cn(
              "site-button relative bg-accent text-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
              isBusy ? "opacity-60" : "cursor-pointer",
            )}
          >
            {isBusy ? "Importing" : "Choose files"}
            <input
              type="file"
              multiple
              accept=".csv,.xlsx"
              disabled={isBusy}
              onChange={(event) => {
                start([...(event.target.files ?? [])]);
                event.target.value = "";
              }}
              className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-default"
            />
          </label>
        </section>
        <div role="status" className="flex flex-col gap-4">
          {files.map((file, index) => <FileResult key={index} file={file} />)}
        </div>
        <p className="text-[15px] text-mute">
          A row that is already in the list is updated, never added twice. Starting a new list? Download the empty file for{" "}
          <a href="/lists/medicines.csv" download className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">medicines</a> or{" "}
          <a href="/lists/tests.csv" download className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">tests</a>.
        </p>
      </div>
    </>
  );
}

function FileResult({ file: { name, type, total, added, updated, same, skipped, isDone, error } }: { file: FileState }) {
  const done = added + updated + same;
  return (
    <section className="admin-panel flex flex-col gap-3 p-5.5">
      <p className="text-sm text-mute wrap-break-word">{name}</p>
      <h2 className="admin-heading">
        {error
          ? "This file is not finished"
          : !type
            ? "Reading the file"
            : isDone
              ? added
                ? `${format(added, type)} added`
                : "Nothing new to add"
              : `Adding ${format(total, type)}`}
      </h2>
      {type && !isDone && !error && (
        <progress aria-label={`Importing ${name}`} max={total} value={done} className="h-2.5 w-full overflow-hidden rounded-full accent-accent" />
      )}
      {error && <p className="text-wine">{error}</p>}
      {type && (updated > 0 || (isDone && same > 0)) && (
        <p>
          {[updated && `${format(updated, type)} updated`, same && `${same.toLocaleString("en-US")} already in the list`].filter(Boolean).join(", ")}.
        </p>
      )}
      {type && skipped.length > 0 && (
        <details className="rounded-2xl bg-amber px-4 py-3 text-brown">
          <summary className="cursor-pointer font-medium">
            {skipped.length} {skipped.length === 1 ? "row was" : "rows were"} left out
          </summary>
          <ul className="mt-2">
            {skipped.slice(0, SKIPPED_SHOWN).map(({ row, reason }) => <li key={row}>Row {row}: {reason}</li>)}
            {skipped.length > SKIPPED_SHOWN && <li>And {skipped.length - SKIPPED_SHOWN} more</li>}
          </ul>
        </details>
      )}
    </section>
  );
}
