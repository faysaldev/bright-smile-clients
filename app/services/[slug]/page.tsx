import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildPageMetadata } from "@/src/lib/metadata";
import { getService } from "@/src/lib/publicData";
import { getSummary } from "@/src/lib/treatments";
import ServiceDetailPage from "@/src/views/ServiceDetailPage";

export const revalidate = 300;

// Each page is made on its first visit and then kept
export const generateStaticParams = () => [];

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
