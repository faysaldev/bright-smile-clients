import { buildPageMetadata } from "@/src/lib/metadata";
import { getClinic } from "@/src/lib/publicData";
import ReduxProvider from "@/src/Provider/ReduxProvider";
import ContactPage from "@/src/views/ContactPage";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Contact us",
  description:
    "Call, write on WhatsApp or send a message to Smile Cue. See the opening hours and the address.",
  path: "/contact",
});

export default async function Page() {
  return (
    <ReduxProvider>
      <ContactPage clinic={await getClinic()} />
    </ReduxProvider>
  );
}
