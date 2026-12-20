type JsonLdProps = {
  data: Record<string, unknown> | Record<string, unknown>[];
};

function sanitizeJsonLd(json: Record<string, unknown>): string {
  return JSON.stringify(json).replace(/</g, "\\u003c");
}

function isJsonLdNode(item: unknown): item is Record<string, unknown> {
  return (
    item != null &&
    typeof item === "object" &&
    typeof (item as Record<string, unknown>)["@context"] === "string"
  );
}

/**
 * Renders one <script> per JSON-LD node. Never bundles multiple graphs in a JSON
 * array (root array has no @context and breaks structured-data parsers).
 */
export function JsonLd({ data }: JsonLdProps) {
  const items = (Array.isArray(data) ? data : [data]).filter(isJsonLdNode);

  if (items.length === 0) return null;

  return (
    <>
      {items.map((item, index) => (
        <script
          key={`jsonld-${String(item["@type"] ?? index)}-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: sanitizeJsonLd(item) }}
        />
      ))}
    </>
  );
}