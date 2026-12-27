import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import teeth from "@/src/assets/teeth/teeth-implant.webp";
import PageTitle from "@/src/components/site/PageTitle";
import SmileOrbit from "@/src/components/site/SmileOrbit";
import { Arrow, Eyebrow } from "@/src/components/site/icons";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="page-top lagoon-light grid items-center gap-10 lg:min-h-svh lg:grid-cols-2">
      <div className="flex flex-col items-start">
        <Eyebrow>404 · Page not found</Eyebrow>
        <PageTitle accent="is missing.">This page</PageTitle>
        <p className="lead mt-5 text-mute">The link may be old. The clinic is still here.</p>
        <div className="page-enter mt-7 flex flex-wrap gap-3">
          <Link href="/" className="site-button bg-accent text-white">Go home <Arrow /></Link>
          <Link href="/booking" className="site-button border border-foreground/25">Book an appointment</Link>
        </div>
      </div>
      <div className="model-stage rise">
        <SmileOrbit />
        <Image src={teeth} alt="" fill priority sizes="(min-width:1024px) 45vw,90vw" className="object-contain p-[9%]" />
      </div>
    </section>
  );
}
