import { cache } from "react";
import { type ClinicSettings, getClinicInfo } from "@/src/lib/clinicSettings";
import type { Doctor } from "@/src/lib/doctorSchedule";

export interface PublicService {
  _id: string;
  slug: string;
  title: string;
  description: string;
  longDescription?: string;
  priceRange?: string;
  duration?: string;
  benefits?: string[];
  process?: { _id?: string; title: string; desc: string }[];
}

export interface PublicDoctor extends Doctor {
  role: string;
  specialty: string;
  bio: string;
  image: string;
  experience?: string;
  education?: string[];
  registrationNumber?: string;
}

export interface PublicTestimonial {
  _id: string;
  name: string;
  role?: string;
  text: string;
  avatar?: string;
}

export interface PublicPost {
  _id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  image: string;
  publishDate?: string;
  author: { name: string; role?: string; avatar?: string };
}

const request = (path: string) =>
  fetch(`${process.env.NEXT_PUBLIC_BASE_URL}${path}`, {
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(10000),
  });

const load = async <T,>(path: string, whenMissing: T): Promise<T> => {
  try {
    const res = await request(path);
    if (!res.ok) throw new Error(`${path} returned ${res.status}`);
    return (await res.json()).data ?? whenMissing;
  } catch (error) {
    // While building there is no earlier page to keep, so leave the content
    // out. Later, failing keeps the last good page online.
    if (process.env.NEXT_PHASE === "phase-production-build") return whenMissing;
    throw error;
  }
};

/** One item by its address, or null when it does not exist. */
const loadOne = async <T,>(path: string): Promise<T | null> => {
  const res = await request(path);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${path} returned ${res.status}`);
  return (await res.json()).data ?? null;
};

export const getServices = () => load<PublicService[]>("/services", []);
export const getDoctors = () => load<PublicDoctor[]>("/doctors", []);
export const getTestimonials = () =>
  load<PublicTestimonial[]>("/testimonials", []);
/** Contact details for every page, so a failed request must not break one. */
export const getClinic = async () =>
  getClinicInfo(
    await load<Partial<ClinicSettings>>("/settings", {}).catch(() => ({})),
  );
export const getPosts = async () =>
  (await load<{ posts?: PublicPost[] }>("/blog?limit=100", {})).posts ?? [];

export const getService = cache((slug: string) =>
  loadOne<PublicService>(`/services/${encodeURIComponent(slug)}`),
);
export const getPost = cache((slug: string) =>
  loadOne<PublicPost>(`/blog/${encodeURIComponent(slug)}`),
);
