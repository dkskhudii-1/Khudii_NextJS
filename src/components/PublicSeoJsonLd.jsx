import { publicPageSeo } from '@/server/seo-intelligence';
import { getPageJsonLd } from '@/lib/seo';

function parseJsonSafe(raw) {
  if (!raw) return null;
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default async function PublicSeoJsonLd({ path = '/', entity = {} }) {
  const row = await publicPageSeo(path).catch(() => null);
  const customJsonLd = parseJsonSafe(row?.json_ld);
  const primaryJsonLd =
    customJsonLd && typeof customJsonLd === 'object' && customJsonLd['@context']
      ? customJsonLd
      : getPageJsonLd(path, {
          ...entity,
          canonical_url: row?.canonical_url || entity?.canonical_url,
          description: row?.meta_description || entity?.description,
          title: row?.meta_title || entity?.title,
        });

  const faqs = parseJsonSafe(row?.aeo_faqs);
  const validFaqs = Array.isArray(faqs)
    ? faqs.filter((f) => f?.question?.trim() && f?.answer?.trim())
    : [];
  const faqJsonLd =
    validFaqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: validFaqs.map((f) => ({
            '@type': 'Question',
            name: f.question.trim(),
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.answer.trim(),
            },
          })),
        }
      : null;

  return (
    <>
      {primaryJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(primaryJsonLd).replace(/</g, '\\u003c'),
          }}
        />
      )}
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c'),
          }}
        />
      )}
    </>
  );
}
