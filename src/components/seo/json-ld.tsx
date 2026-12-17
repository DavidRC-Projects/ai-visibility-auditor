import type { JsonLd } from "@/src/lib/seo/json-ld";

export function JsonLdScripts({ data }: { data: JsonLd[] }) {
  return (
    <>
      {data.map((block, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block) }}
        />
      ))}
    </>
  );
}