import { buildPageMetadata } from "@/src/lib/metadata";
import { getServices } from "@/src/lib/publicData";
import { sortTreatments } from "@/src/lib/treatments";
import ServicesPage from "@/src/views/ServicesPage";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Dental treatments and prices",
  description:
    "See what each treatment costs and how long it takes, then book a time online.",
  path: "/services",
});

export default async function Page() {
  return <ServicesPage services={sortTreatments(await getServices())} />;
}
