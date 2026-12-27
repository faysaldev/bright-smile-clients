import CareSteps from "@/src/components/landing/CareSteps";
import LatestArticles from "@/src/components/landing/LatestArticles";
import PatientStories from "@/src/components/landing/PatientStories";
import PhotoCards from "@/src/components/landing/PhotoCards";
import SmileStory from "@/src/components/landing/SmileStory";
import TeamTiles from "@/src/components/landing/TeamTiles";
import WhiteningCompare from "@/src/components/landing/WhiteningCompare";
import SmileEdge from "@/src/components/site/SmileEdge";
import type {
  PublicDoctor,
  PublicPost,
  PublicService,
  PublicTestimonial,
} from "@/src/lib/publicData";

export default function HomePage({
  treatments,
  testimonials,
  doctors,
  posts,
}: {
  treatments: PublicService[];
  testimonials: PublicTestimonial[];
  doctors: PublicDoctor[];
  posts: PublicPost[];
}) {
  return (
    <div className="landing">
      <SmileStory treatments={treatments} stories={testimonials} />
      {treatments.length > 0 && <SmileEdge above="bg-foreground" band="bg-lagoon" />}
      <PhotoCards />
      <CareSteps />
      <WhiteningCompare />
      {doctors.length > 0 && <TeamTiles doctors={doctors} />}
      {testimonials.length > 0 && <PatientStories stories={testimonials} />}
      {posts.length > 0 && <LatestArticles posts={posts} />}
    </div>
  );
}
