import BookingPanel from "@/src/components/landing/BookingPanel";
import DoctorList from "@/src/components/landing/DoctorList";
import HomeFaq from "@/src/components/landing/HomeFaq";
import PatientStories from "@/src/components/landing/PatientStories";
import SmileStage from "@/src/components/landing/SmileStage";
import TaglineReveal from "@/src/components/landing/TaglineReveal";
import VisitSteps from "@/src/components/landing/VisitSteps";
import WhiteningCompare from "@/src/components/landing/WhiteningCompare";
import type {
  HomeDoctor,
  HomeService,
  HomeTestimonial,
} from "@/src/lib/homeData";

export default function HomePage({
  services,
  doctors,
  testimonials,
}: {
  services: HomeService[];
  doctors: HomeDoctor[];
  testimonials: HomeTestimonial[];
}) {
  return (
    // The page starts behind the floating navigation bar
    <div className="landing -mt-20 bg-white text-foreground">
      <SmileStage services={services} doctors={doctors} />
      <VisitSteps />
      <TaglineReveal />
      <WhiteningCompare />
      {doctors.length > 0 && <DoctorList doctors={doctors} />}
      {testimonials.length > 0 && <PatientStories stories={testimonials} />}
      <HomeFaq />
      <BookingPanel doctors={doctors} />
    </div>
  );
}
