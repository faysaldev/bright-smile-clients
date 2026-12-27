import type {
  PublicPost,
  PublicService,
  PublicTestimonial,
} from "@/src/lib/publicData";

export type BookingStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";

export interface Booking {
  _id: string;
  date: string;
  timeSlot: string;
  status: BookingStatus;
  /** Bookings from before the queue have no number or queue link. */
  serial?: number;
  trackingToken?: string;
  isWalkIn?: boolean;
  serviceId: { _id: string; title: string } | null;
  doctorId: { _id: string; name: string } | null;
  patientInfo: {
    name: string;
    email: string;
    phone: string;
    isNewPatient: boolean;
    notes?: string;
  };
}

export interface NewBooking {
  serviceId: string;
  doctorId: string;
  date: string;
  timeSlot: string;
  patientInfo: Booking["patientInfo"];
}

export interface Message {
  _id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: "unread" | "read" | "replied";
  createdAt: string;
}

export interface Dashboard {
  stats: {
    bookings: number;
    newPatients: number;
    estimatedIncome: number;
    averageRating: number | null;
  };
  week: { day: string; seen: number }[];
  nextBookings: Booking[];
  unconfirmed: Booking[];
}

export interface ActivityLog {
  _id: string;
  module: string;
  details: string;
  performedBy?: { name: string } | null;
  createdAt: string;
}

export interface Treatment extends PublicService {
  status?: "active" | "inactive";
}

export type TreatmentInput = Required<
  Pick<
    Treatment,
    | "title"
    | "description"
    | "longDescription"
    | "priceRange"
    | "duration"
    | "benefits"
    | "status"
  >
> & { process: { step: number; title: string; desc: string }[] };

export interface DoctorInput {
  name: string;
  role: string;
  specialty: string;
  experience: string;
  bio: string;
  education: string[];
  registrationNumber: string;
  image: string;
}

export interface Article extends PublicPost {
  /** Articles saved before drafts existed have none, and are published. */
  status?: "Draft" | "Published";
  tags?: string[];
}

export interface ArticleInput {
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  image: string;
  readTime: string;
  status: "Draft" | "Published";
  author: { name: string; role: string; avatar: string };
  publishDate?: string;
}

export interface Story extends PublicTestimonial {
  rating: number;
  status?: "active" | "inactive";
}

export interface StoryInput {
  name: string;
  role: string;
  text: string;
  rating: number;
  avatar?: string;
  status: "active" | "inactive";
}
