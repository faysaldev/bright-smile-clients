"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import FormError from "@/src/components/admin/FormError";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import ImportCheck from "@/src/components/care/ImportCheck";
import {
  useGetMedicalTestsQuery,
  useGetMedicinesQuery,
} from "@/src/redux/features/catalog/catalogApi";
import { readExcel } from "@/src/lib/excel";
import { LISTS, type ListType } from "@/src/lib/importList";

const MAX_ROWS = 5000;

// This page is built ahead of time, so only the browser knows its search params
export default function ImportPage() {
  return (
    <Suspense>
      <ImportList />
    </Suspense>
  );
}

function ImportList() {
  const type: ListType = useSearchParams().get("list") === "tests" ? "tests" : "medicines";
  const { many, fields } = LISTS[type];
  const medicines = useGetMedicinesQuery(undefined, { skip: type !== "medicines" });
  const tests = useGetMedicalTestsQuery(undefined, { skip: type !== "tests" });
  const { data: existing, isError, refetch } = type === "medicines" ? medicines : tests;
  const [file, setFile] = useState<{ name: string; rows: string[][] } | null>(null);
  const [error, setError] = useState("");
  const [isReading, setIsReading] = useState(false);

  const open = async (chosen: File | undefined) => {
    if (!chosen) return;
    setError("");
    setIsReading(true);
    try {
      const rows = await readExcel(chosen);
      const count = rows.slice(1).filter((row) => row.some(Boolean)).length;
      if (!rows[0]?.some(Boolean)) throw new Error("Row 1 is empty. Put the column titles there, such as Name.");
      if (!count) throw new Error("There is nothing below the column titles.");
      if (count > MAX_ROWS) throw new Error(`This list has ${count} rows. Import at most ${MAX_ROWS} at a time.`);
      setFile({ name: chosen.name, rows });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "This file could not be opened.");
    }
    setIsReading(false);
  };

  if (!existing) return <ListState isError={isError} onRetry={refetch} />;
  if (file) {
    return <ImportCheck type={type} file={file} existing={existing} onCancel={() => setFile(null)} />;
  }

  return (
    <>
      <PageHeader title={`Import ${many}`} subtitle="Nothing is saved until you have checked the list">
        <Link href="/admin-access/medicines" className="site-button site-button-sm bg-white">Back to the list</Link>
      </PageHeader>
      <section className="admin-panel flex max-w-3xl flex-col items-start gap-6 p-[clamp(1.25rem,3vw,2rem)]">
        <div>
          <h2 className="admin-heading">Choose your Excel file</h2>
          <p className="mt-2 text-mute">
            Put the column titles in row 1. We look for {fields.map(({ label }) => label.toLowerCase()).join(", ")}, and you can match other titles yourself.
          </p>
        </div>
        <label className="site-button relative cursor-pointer bg-accent text-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent">
          {isReading ? "Opening" : "Choose a file"}
          <input
            type="file"
            accept=".xlsx"
            disabled={isReading}
            onChange={(event) => {
              open(event.target.files?.[0]);
              event.target.value = "";
            }}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
        <FormError message={error} />
        <p>
          No list yet?{" "}
          <a href={`/lists/${type}.xlsx`} download className="font-semibold text-accent underline underline-offset-4">
            Download an empty Excel file
          </a>
        </p>
      </section>
    </>
  );
}
