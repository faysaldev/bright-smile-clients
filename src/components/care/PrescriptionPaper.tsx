import Image from "next/image";
import { useGetSettingsQuery } from "@/src/redux/features/settings/settingsApi";
import type { PaperPrescription } from "@/src/lib/careTypes";
import { getClinicInfo } from "@/src/lib/clinicSettings";
import {
  capitalize,
  describeDoseAndDays,
  describeMedicine,
  formatAge,
  formatDays,
  formatLongDate,
  formatMedicine,
  formatNextVisit,
  formatTeeth,
  getTotal,
  TIMES,
} from "@/src/lib/doses";
import { formatTime } from "@/src/lib/appointmentDate";
import { getQrPath } from "@/src/lib/qr";

/**
 * A signed prescription, laid out like the sheet of paper. Printing fills one
 * A4 page, and always uses the table, also from a phone.
 */
export default function PrescriptionPaper({
  prescription,
  shareUrl,
  isCorrected,
}: {
  prescription: PaperPrescription;
  /** The private link, printed as a code to scan */
  shareUrl?: string;
  isCorrected: boolean;
}) {
  const { data: settings } = useGetSettingsQuery();
  const clinic = getClinicInfo(settings);
  const { patient, doctor, medicines, tests, signedAt } = prescription;

  return (
    <article aria-label="Signed prescription" className="flex flex-col gap-6 rounded-[14px] bg-white p-[clamp(1.25rem,3vw,2.5rem)] text-[15px] leading-relaxed wrap-break-word print:min-h-[265mm] print:rounded-none print:p-0">
      <header className="flex flex-wrap justify-between gap-5 border-b-[3px] border-seafoam pb-5">
        <div>
          <Image src="/smile-cue.svg" alt={clinic.clinicName} width={1252} height={256} className="h-auto w-40" />
          <p className="mt-3 max-w-60 text-sm text-mute">{clinic.address}<br />{clinic.phone}</p>
        </div>
        <p className="sm:text-right print:text-right">
          <strong className="font-semibold">{doctor.name}</strong>
          <span className="block text-sm text-mute">{doctor.specialty}</span>
          {doctor.registrationNumber && <span className="block text-sm text-mute">Reg. no. {doctor.registrationNumber}</span>}
        </p>
      </header>
      <dl className="grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-4 print:grid-cols-4">
        <Fact title="Patient">{patient.name}</Fact>
        <Fact title="Age">{formatAge(patient.dateOfBirth, signedAt) || "Not given"}</Fact>
        <Fact title="Date">{formatLongDate(signedAt)}</Fact>
        <Fact title="Allergies" className={patient.allergies.length ? "text-wine" : undefined}>
          {patient.allergies.map(capitalize).join(", ") || "None known"}
        </Fact>
        <Fact title="Problem" isWide>
          {[prescription.problem, formatTeeth(prescription.teeth).toLowerCase()].filter(Boolean).join(", ")}
        </Fact>
      </dl>
      {medicines.length > 0 && (
        <>
          <table className="w-full text-left text-sm max-md:hidden print:table">
            <thead>
              <tr className="border-b-2 border-foreground">
                {["Medicine", ...TIMES, "Food", "For", "Total"].map((title) => (
                  <th key={title} scope="col" className="py-2 pr-3 font-normal text-mute">{title}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {medicines.map((item) => (
                <tr key={item.medicineId} className="break-inside-avoid border-b align-top">
                  <th scope="row" className="py-3 pr-3 font-semibold">
                    {formatMedicine(item)}
                    <span className="block font-normal text-mute">{describeMedicine(item)}</span>
                  </th>
                  {TIMES.map((time, index) => (
                    <td key={time} className="py-3 pr-3">
                      {item.times[index] ? capitalize(item.amount) : <span className="text-mute">No</span>}
                    </td>
                  ))}
                  <td className="py-3 pr-3">{item.food}</td>
                  <td className="py-3 pr-3 whitespace-nowrap">{formatDays(item.days)}</td>
                  <td className="py-3 whitespace-nowrap">{getTotal(item)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="flex flex-col border-t-2 border-foreground md:hidden print:hidden">
            {medicines.map((item) => (
              <li key={item.medicineId} className="border-b py-3">
                <strong className="font-semibold">{formatMedicine(item)}</strong>
                <span className="block text-mute">{describeMedicine(item)}</span>
                <span className="block">{describeDoseAndDays(item)}.</span>
                {getTotal(item) && <span className="block text-mute">{getTotal(item)} in total</span>}
              </li>
            ))}
          </ul>
        </>
      )}
      <dl className="grid gap-x-5 gap-y-4 sm:grid-cols-2 print:grid-cols-2">
        {tests.length > 0 && (
          <Fact title="Tests">
            {tests.map(({ testId, name, preparation }) => (
              <span key={testId} className="block">
                {name}
                {preparation && <span className="font-normal text-mute">, {preparation.toLowerCase()}</span>}
              </span>
            ))}
          </Fact>
        )}
        <Fact title="Next visit">{formatNextVisit(prescription.nextVisit)}</Fact>
        {prescription.advice && (
          <Fact title="Advice" isWide><span className="font-normal whitespace-pre-line">{prescription.advice}</span></Fact>
        )}
      </dl>
      <footer className="mt-auto flex break-inside-avoid flex-wrap items-end justify-between gap-6 border-t pt-5 text-sm print:border-0">
        {shareUrl && <QrCode url={shareUrl} />}
        <p className="print:w-64 print:border-t print:border-foreground print:pt-2 print:text-center">
          Signed by {doctor.name}
          <span className="block text-mute">{formatLongDate(signedAt)} at {formatTime(signedAt)}</span>
          {isCorrected && <span className="block text-mute">Corrected copy</span>}
        </p>
      </footer>
    </article>
  );
}

function Fact({ title, isWide, className = "", children }: { title: string; isWide?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <div className={isWide ? "col-span-full" : undefined}>
      <dt className="text-sm text-mute">{title}</dt>
      <dd className={`font-semibold ${className}`}>{children}</dd>
    </div>
  );
}

function QrCode({ url }: { url: string }) {
  const { path, size } = getQrPath(url);
  return (
    <div className="flex items-center gap-3.5">
      <svg role="img" aria-label="Code to scan" viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" className="size-24 shrink-0">
        <path d={path} fill="#0a363b" />
      </svg>
      <p className="max-w-44 text-mute">Scan to open this prescription on your phone.</p>
    </div>
  );
}
