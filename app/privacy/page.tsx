import LegalPage from "@/src/components/site/LegalPage";
import { buildPageMetadata } from "@/src/lib/metadata";
import { getClinic } from "@/src/lib/publicData";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Privacy policy",
  description:
    "What personal information BrightSmile Dental collects when you book, how it is used, and your rights.",
  path: "/privacy",
});

export default async function PrivacyPage() {
  const { phone } = await getClinic();
  return (
    <LegalPage
      title="Privacy policy"
      updated="January 1, 2025"
      sections={[
        {
          title: "Information we collect",
          text: "We collect personal information you provide when booking appointments, including your name, email, phone number, and dental health information necessary for treatment.",
        },
        {
          title: "How we use your information",
          text: "Your information is used to schedule appointments, provide dental care, communicate about treatments, and improve our services. We never sell your personal data.",
        },
        {
          title: "Data security",
          text: "We implement industry-standard security measures to protect your data, including encryption, secure servers, and access controls.",
        },
        {
          title: "Your rights",
          text: "You have the right to access, correct, or delete your personal data at any time. Contact us at privacy@brightsmile.com for any requests.",
        },
        {
          title: "Contact",
          text: `For privacy-related inquiries, contact us at privacy@brightsmile.com or call ${phone}.`,
        },
      ]}
    />
  );
}
