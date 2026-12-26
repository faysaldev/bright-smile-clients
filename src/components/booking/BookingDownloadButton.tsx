"use client";

import { PDFDownloadLink } from "@react-pdf/renderer";
import BookingPDF, { type BookingDetails, type ClinicDetails } from "./BookingPDF";

export default function BookingDownloadButton({
  data,
  clinic,
  className,
}: {
  data: BookingDetails;
  clinic: ClinicDetails;
  className?: string;
}) {
  const name = data.patientName.trim().replace(/\s+/g, "-").toLowerCase();
  return (
    <PDFDownloadLink
      document={<BookingPDF data={data} clinic={clinic} />}
      fileName={`appointment-${name || "summary"}.pdf`}
      className={className}
    >
      {({ loading }) => (loading ? "Preparing PDF" : "Download as PDF")}
    </PDFDownloadLink>
  );
}
