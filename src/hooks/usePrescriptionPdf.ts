import { createElement, useState } from "react";
import { toast } from "sonner";
import type { ClinicDetails } from "@/src/components/booking/BookingPDF";
import type { PaperPrescription } from "@/src/lib/careTypes";

// The letters the PDF font can draw. A name in another alphabet would come out
// wrong, and that must never happen on a prescription.
const PDF_LETTERS = /^[\n\r\u0020-\u007e\u00a0-\u00ff‘’“”–—•…€™ŠšŽžŒœŸ]*$/;

export const canDrawInPdf = (value: unknown): boolean => {
  if (typeof value === "string") return PDF_LETTERS.test(value);
  if (value && typeof value === "object") return Object.values(value).every(canDrawInPdf);
  return true;
};

/** Makes the PDF only when someone asks, because the tool for it is large. */
export const usePrescriptionPdf = () => {
  const [isPreparing, setIsPreparing] = useState(false);

  const download = async (paper: {
    prescription: PaperPrescription;
    clinic: ClinicDetails;
    shareUrl?: string;
    isCorrected: boolean;
  }) => {
    const { patient, doctor, medicines, tests, problem, advice } = paper.prescription;
    const { clinicName, address, phone } = paper.clinic;
    if (!canDrawInPdf([patient, doctor, medicines, tests, problem, advice, clinicName, address, phone])) {
      toast("Choose Save as PDF in the print window.", { duration: 8000 });
      window.print();
      return;
    }
    setIsPreparing(true);
    try {
      const [{ pdf }, { default: PrescriptionPDF }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("@/src/components/care/PrescriptionPDF"),
      ]);
      // The PDF tool wants its own Document type, which this component returns
      const file = createElement(PrescriptionPDF, paper) as unknown as Parameters<typeof pdf>[0];
      const url = URL.createObjectURL(await pdf(file).toBlob());
      const link = document.createElement("a");
      link.href = url;
      link.download = `prescription-${patient.name.trim().replace(/\s+/g, "-").toLowerCase()}.pdf`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      toast.error("The PDF was not made. Please try again, or print the page.");
    }
    setIsPreparing(false);
  };

  return { download, isPreparing };
};
