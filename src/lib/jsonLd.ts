import { siteConfig } from "./metadata";

/**
 * JSON-LD structured data for Google rich results.
 * The contact details come from the clinic settings.
 */
export function getDentalClinicJsonLd(clinic: {
  clinicName: string;
  phone: string;
  contactEmail: string;
  address: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Dentist",
    name: clinic.clinicName,
    description: siteConfig.description,
    url: siteConfig.url,
    logo: `${siteConfig.url}/logo-bg.png`,
    image: `${siteConfig.url}/logo-bg.png`,
    telephone: clinic.phone,
    email: clinic.contactEmail,
    address: clinic.address,
  };
}

/** JSON-LD for a blog post (Article schema). */
export function getBlogPostJsonLd(post: {
  title: string;
  description: string;
  url: string;
  image?: string;
  publishDate?: string;
  authorName?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    url: post.url,
    image: post.image || `${siteConfig.url}/logo-bg.png`,
    datePublished: post.publishDate || new Date().toISOString(),
    author: {
      "@type": "Person",
      name: post.authorName || "BrightSmile Dental",
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: {
        "@type": "ImageObject",
        url: `${siteConfig.url}/logo-bg.png`,
      },
    },
  };
}

/** JSON-LD for FAQ pages. */
export function getFaqJsonLd(
  faqs: Array<{ question: string; answer: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

/** JSON for a script tag. Text such as "</script>" cannot end it early. */
export const toJsonLd = (data: object) =>
  JSON.stringify(data).replace(/</g, "\\u003c");
