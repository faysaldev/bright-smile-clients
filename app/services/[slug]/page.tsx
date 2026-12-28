import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildPageMetadata } from "@/src/lib/metadata";
import { getService, getServices } from "@/src/lib/publicData";
import { getSummary } from "@/src/lib/treatments";
import ServiceDetailPage from "@/src/views/ServiceDetailPage";

export const revalidate = 300;

// Made during the build, so the first visitor does not wait. Later ones are made when asked for.
export const generateStaticParams = async () =>
  (await getServices()).map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) return { title: "Page not found" };
  return buildPageMetadata({
    title: service.title,
    description: getSummary(service.description),
    path: `/services/${slug}`,
  });
}

export default async function Page({ params }: Props) {
  const service = await getService((await params).slug);
  if (!service) notFound();
  return <ServiceDetailPage service={service} />;
}
