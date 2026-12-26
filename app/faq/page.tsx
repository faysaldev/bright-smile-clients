import { getFaqJsonLd, toJsonLd } from "@/src/lib/jsonLd";
import { buildPageMetadata } from "@/src/lib/metadata";
import { getClinic } from "@/src/lib/publicData";
import { getQuestionGroups } from "@/src/lib/questions";
import FaqPage from "@/src/views/FaqPage";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Questions before you book",
  description:
    "How booking and the live queue work, what to expect from treatment, and what to do in an emergency.",
  path: "/faq",
});

export default async function Page() {
  const { phone } = await getClinic();
  const groups = getQuestionGroups(phone);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: toJsonLd(getFaqJsonLd(groups.flatMap((group) => group.questions))),
        }}
      />
      <FaqPage groups={groups} />
    </>
  );
}
