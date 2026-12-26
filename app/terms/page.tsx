import LegalPage from "@/src/components/site/LegalPage";
import { buildPageMetadata } from "@/src/lib/metadata";

export const metadata = buildPageMetadata({
  title: "Terms of service",
  description:
    "The terms for using the BrightSmile Dental website, booking and cancelling appointments, and paying.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of service"
      updated="January 1, 2025"
      sections={[
        {
          title: "Acceptance of terms",
          text: "By accessing and using the BrightSmile Dental website and services, you agree to be bound by these terms and conditions.",
        },
        {
          title: "Appointments",
          text: "Online bookings are subject to confirmation. We require 24-hour notice for cancellations. Missed appointments may incur a fee.",
        },
        {
          title: "Payment",
          text: "Payment is due at the time of service unless prior arrangements have been made. We accept major credit cards, insurance, and approved payment plans.",
        },
        {
          title: "Limitation of liability",
          text: "BrightSmile Dental provides information on this website for general purposes. Individual treatment outcomes may vary.",
        },
        {
          title: "Contact",
          text: "Questions about these terms can be directed to legal@brightsmile.com.",
        },
      ]}
    />
  );
}
