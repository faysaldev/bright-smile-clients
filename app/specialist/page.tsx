import { buildPageMetadata } from "@/src/lib/metadata";
import { getDoctors } from "@/src/lib/publicData";
import SpecialistPage from "@/src/views/SpecialistPage";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Our dentists",
  description:
    "Meet the dentists at BrightSmile Dental, see what each one does, and book with the one you choose.",
  path: "/specialist",
});

export default async function Page() {
  return <SpecialistPage doctors={await getDoctors()} />;
}
