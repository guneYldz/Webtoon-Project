export const SITE_NAME = "Kaos Manga";

/**
 * Normalize whitespace/linebreaks and trim surrounding spaces for SEO fields.
 */
export function cleanSeoText(value) {
  return String(value ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Remove any trailing "| Kaos Manga" or "- Kaos Manga" suffix so Next.js's
 * `%s | Kaos Manga` layout template can never produce duplicate brand suffixes.
 */
export function stripBrandSuffix(value) {
  let text = cleanSeoText(value);
  const suffixRe = /\s*(?:\||-|—|–)\s*Kaos\s+Manga\s*$/i;
  while (suffixRe.test(text)) {
    text = text.replace(suffixRe, "").trim();
  }
  return text;
}

/**
 * Append the canonical brand suffix once for Open Graph / Twitter titles.
 */
export function withBrandTitle(innerTitle) {
  const clean = stripBrandSuffix(innerTitle);
  return clean ? `${clean} | ${SITE_NAME}` : SITE_NAME;
}

/**
 * Canonical series title (without trailing "| Kaos Manga", added by root template).
 * Result with template: "{Seri Adı} Oku - Türkçe {Webtoon/Manga/Novel} | Kaos Manga"
 */
export function buildSeriesMetaTitle(rawTitle, kind) {
  const cleanTitle = stripBrandSuffix(rawTitle) || "Seri";
  const cleanKind = cleanSeoText(kind) || "Webtoon";
  return `${cleanTitle} Oku - Türkçe ${cleanKind}`;
}

/**
 * Canonical chapter title (without trailing "| Kaos Manga", added by root template).
 * Result with template: "{Seri Adı} Bölüm {No} Oku - Türkçe {Webtoon/Manga/Novel} | Kaos Manga"
 */
export function buildChapterMetaTitle(rawSeriesTitle, cleanNum, kind) {
  const cleanTitle = stripBrandSuffix(rawSeriesTitle) || "Seri";
  const cleanKind = cleanSeoText(kind) || "Webtoon";
  return `${cleanTitle} Bölüm ${cleanNum} Oku - Türkçe ${cleanKind}`;
}

/**
 * Strip redundant "Bölüm {No} - " or "Chapter {No}:" prefix from a chapter subtitle.
 */
export function cleanChapterSubtitle(rawSubtitle, cleanNum) {
  let text = cleanSeoText(rawSubtitle);
  if (!text) return null;
  if (cleanNum !== undefined && cleanNum !== null && String(cleanNum) !== "") {
    const escapedNum = String(cleanNum).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const dupPrefixRe = new RegExp(
      `^(?:b[oö]l[uü]m|chapter|ch\\.?|ep\\.?)\\s*#?\\s*${escapedNum}\\s*(?:[:\\-—–|.]\\s*)?`,
      "i"
    );
    text = text.replace(dupPrefixRe, "").trim();
  }
  return text || null;
}

/**
 * Produce a clean, single-line meta description without cutting mid-word.
 */
export function buildMetaDescription(rawText, fallback, maxLen = 158) {
  const text = cleanSeoText(rawText) || cleanSeoText(fallback);
  if (text.length <= maxLen) return text;
  const sliced = text.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  const cut = lastSpace > maxLen * 0.65 ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.replace(/[,:;.\-–—\s]+$/, "")}…`;
}
