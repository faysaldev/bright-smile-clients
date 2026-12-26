import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import teeth from "@/src/assets/teeth/teeth-implant.webp";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="site page-top grid items-center gap-10 bg-accent pb-0! text-white! lg:min-h-180 lg:grid-cols-2">
      <div className="rise flex flex-col items-start gap-6 lg:pb-24">
        <h1 className="display">This page is missing, like a lost tooth</h1>
        <p className="lead">The link may be old. The clinic is still here.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/" className="site-button bg-white text-accent">
            Go to the home page
          </Link>
          <Link href="/booking" className="site-button bg-foreground text-white">
            Book an appointment
          </Link>
        </div>
      </div>
      <Image src={teeth} alt="" priority sizes="(min-width: 1024px) 45vw, 90vw" className="w-full" />
    </section>
  );
}
