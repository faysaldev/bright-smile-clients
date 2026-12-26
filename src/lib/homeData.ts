import type { Doctor } from "@/src/lib/doctorSchedule";

export interface HomeService {
  _id: string;
  slug: string;
  title: string;
  description: string;
  priceRange?: string;
  duration?: string;
}

export interface HomeDoctor extends Doctor {
  role: string;
  specialty: string;
  bio: string;
  image: string;
}

export interface HomeTestimonial {
  _id: string;
  name: string;
  role?: string;
  text: string;
  avatar?: string;
}

const load = async <T,>(path: string): Promise<T[]> => {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}${path}`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`${path} returned ${res.status}`);
    const { data } = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    // While building there is no earlier page to keep, so leave the section
    // out. Later, failing keeps the last good page online.
    if (process.env.NEXT_PHASE === "phase-production-build") return [];
    throw error;
  }
};

export const getHomeData = async () => {
  const [services, doctors, testimonials] = await Promise.all([
    load<HomeService>("/services"),
    load<HomeDoctor>("/doctors"),
    load<HomeTestimonial>("/testimonials"),
  ]);
  return { services, doctors, testimonials };
};
