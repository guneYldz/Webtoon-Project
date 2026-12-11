import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import {
  decodeRouteParam,
  encodeRouteParam,
  fetchSsrJson,
  resolveMediaUrl,
  SITE_URL,
} from "@/lib/apiClient";
import { seriesKindTr, seriesRoutePrefix } from "@/lib/seriesType";
import { formatChapterNumber, isAutoChapterTitle } from "@/lib/chapterTitle";
import {
  buildChapterMetaTitle,
  buildMetaDescription,
  buildSeriesMetaTitle,
  cleanChapterSubtitle,
  cleanSeoText,
  withBrandTitle,
} from "@/lib/seo";
import SeriesDetailView from "@/components/SeriesDetailView";
import WebtoonReadingClient from "@/components/WebtoonReadingClient";

const getComicSeries = cache(async (id) => {
  return fetchSsrJson(`/webtoons/${encodeRouteParam(id)}`, { revalidate: 60 });
});

const getComicEpisode = cache(async (episodeId) => {
  return fetchSsrJson(`/episodes/${encodeRouteParam(episodeId)}`, {
    revalidate: 300,
  });
});

const getComicSeriesEpisodes = cache(async (seriesId) => {
  try {
    const res = await fetchSsrJson(`/webtoons/${encodeRouteParam(seriesId)}`, {
      revalidate: 60,
    });
    if (res.status !== "ok") return [];
    const list = Array.isArray(res.data?.episodes) ? res.data.episodes : [];
    return [...list].sort(
      (a, b) => Number(b.episode_number) - Number(a.episode_number)
    );
  } catch {
    return [];
  }
});

export async function generateComicDetailMetadata(id) {
  const decodedId = decodeRouteParam(id);
  let result;
  try {
    result = await getComicSeries(id);
  } catch {
    return {
      title: "Türkçe Webtoon ve Manga",
      robots: { index: false, follow: false },
    };
  }

  if (result.status !== "ok") {
    return {
      title: "Seri Bulunamadı",
      robots: { index: false, follow: false },
    };
  }

  const series = result.data;
  const canonicalSlug = String(series.slug || decodedId);
  const encodedSlug = encodeRouteParam(canonicalSlug);
  const canonicalPrefix = seriesRoutePrefix(series.type, series.typeLabel);
  const cleanTitle = cleanSeoText(series.title) || "Seri";
  const kind = seriesKindTr(series.type, series.typeLabel);
  const title = buildSeriesMetaTitle(cleanTitle, kind);
  const fullTitle = withBrandTitle(title);
  const description = buildMetaDescription(
    series.summary,
    `${cleanTitle} Türkçe ${kind.toLowerCase()} oku. Kaos Manga'da ücretsiz webtoon, manga ve novel.`
  );
  const canonicalUrl = `${SITE_URL}/${canonicalPrefix}/${encodedSlug}`;
  const coverUrl = series.cover_image
    ? resolveMediaUrl(series.cover_image)
    : "/og-image.png";

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: fullTitle,
      description,
      type: "book",
      url: canonicalUrl,
      images: [{ url: coverUrl, alt: `${cleanTitle} ${kind} kapağı` }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [coverUrl],
    },
  };
}

export async function renderComicDetailPage(id, expectedPrefix) {
  const decodedId = decodeRouteParam(id);
  const result = await getComicSeries(id);

  if (result.status === "not_found") {
    notFound();
  }

  const series = result.data;
  const canonicalSlug = String(series.slug || decodedId);
  const encodedSlug = encodeRouteParam(canonicalSlug);
  const canonicalPrefix = seriesRoutePrefix(series.type, series.typeLabel);

  if (
    expectedPrefix !== canonicalPrefix ||
    (series.slug && decodedId !== String(series.slug))
  ) {
    permanentRedirect(`/${canonicalPrefix}/${encodedSlug}`);
  }

  const canonicalUrl = `${SITE_URL}/${canonicalPrefix}/${encodedSlug}`;
  const cleanTitle = cleanSeoText(series.title) || "Seri";
  const kind = seriesKindTr(series.type, series.typeLabel);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ComicSeries",
    name: cleanTitle,
    description:
      cleanSeoText(series.summary) || `${cleanTitle} Türkçe ${kind} oku`,
    genre: kind,
    inLanguage: "tr-TR",
    url: canonicalUrl,
    image: series.cover_image ? resolveMediaUrl(series.cover_image) : undefined,
    publisher: {
      "@type": "Organization",
      name: "Kaos Manga",
      url: SITE_URL,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SeriesDetailView
        series={series}
        type="webtoon"
        routeKey={canonicalSlug}
      />
    </>
  );
}

export async function generateComicEpisodeMetadata(id, episodeId) {
  const decodedId = decodeRouteParam(id);
  const decodedEpisodeId = decodeRouteParam(episodeId);
  let result;
  try {
    result = await getComicEpisode(episodeId);
  } catch {
    return {
      title: "Bölüm Yükleniyor",
      robots: { index: false, follow: false },
    };
  }

  if (result.status !== "ok") {
    return {
      title: "Bölüm Bulunamadı",
      robots: { index: false, follow: false },
    };
  }

  const episode = result.data;
  const canonicalSlug = String(episode.webtoon_slug || decodedId);
  const encodedSlug = encodeRouteParam(canonicalSlug);
  const canonicalEpisodeId = String(episode.id ?? decodedEpisodeId);
  const encodedEpisodeId = encodeRouteParam(canonicalEpisodeId);
  const canonicalPrefix = seriesRoutePrefix(episode.series_type);
  const cleanNum = formatChapterNumber(episode.episode_number);
  const kind = seriesKindTr(episode.series_type);
  const cleanSeriesTitle = cleanSeoText(episode.webtoon_title) || "Seri";
  const customTitle =
    episode.title && !isAutoChapterTitle(episode.title)
      ? cleanChapterSubtitle(episode.title, cleanNum)
      : null;
  const pageCount = Array.isArray(episode.images) ? episode.images.length : 0;

  const title = buildChapterMetaTitle(cleanSeriesTitle, cleanNum, kind);
  const fullTitle = withBrandTitle(title);

  const description = buildMetaDescription(
    `${cleanSeriesTitle} serisinin ${cleanNum}. bölümünü${
      customTitle ? ` (${customTitle})` : ""
    }${
      pageCount > 0 ? ` ${pageCount} sayfa yüksek kalitede` : ""
    } Kaos Manga'da Türkçe ${kind.toLowerCase()} olarak ücretsiz oku.`,
    `${cleanSeriesTitle} Bölüm ${cleanNum} Türkçe ${kind.toLowerCase()} oku.`
  );

  const canonicalUrl = `${SITE_URL}/${canonicalPrefix}/${encodedSlug}/bolum/${encodedEpisodeId}`;
  const coverUrl = episode.webtoon_cover
    ? resolveMediaUrl(episode.webtoon_cover)
    : "/og-image.png";

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: fullTitle,
      description,
      type: "article",
      url: canonicalUrl,
      images: [{ url: coverUrl, alt: `${cleanSeriesTitle} kapağı` }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [coverUrl],
    },
  };
}

export async function renderComicEpisodePage(id, episodeId, expectedPrefix) {
  const decodedId = decodeRouteParam(id);
  const decodedEpisodeId = decodeRouteParam(episodeId);
  const [episodeRes, episodes] = await Promise.all([
    getComicEpisode(episodeId),
    getComicSeriesEpisodes(id),
  ]);

  if (episodeRes.status === "not_found") {
    notFound();
  }

  const episode = episodeRes.data;
  const canonicalSlug = String(episode.webtoon_slug || decodedId);
  const encodedSlug = encodeRouteParam(canonicalSlug);
  const canonicalEpisodeId = String(episode.id ?? decodedEpisodeId);
  const encodedEpisodeId = encodeRouteParam(canonicalEpisodeId);
  const canonicalPrefix = seriesRoutePrefix(episode.series_type);

  if (
    expectedPrefix !== canonicalPrefix ||
    decodedId !== canonicalSlug ||
    decodedEpisodeId !== canonicalEpisodeId
  ) {
    permanentRedirect(
      `/${canonicalPrefix}/${encodedSlug}/bolum/${encodedEpisodeId}`
    );
  }

  const cleanNum = formatChapterNumber(episode.episode_number);
  const kind = seriesKindTr(episode.series_type);
  const cleanSeriesTitle = cleanSeoText(episode.webtoon_title) || "Seri";
  const customTitle =
    episode.title && !isAutoChapterTitle(episode.title)
      ? cleanChapterSubtitle(episode.title, cleanNum)
      : null;
  const chapterHeading = customTitle
    ? `Bölüm ${cleanNum}: ${customTitle}`
    : `Bölüm ${cleanNum}`;

  const normalizedEpisode = {
    ...episode,
    webtoon_title: cleanSeriesTitle,
    webtoon_cover: episode.webtoon_cover
      ? resolveMediaUrl(episode.webtoon_cover)
      : episode.webtoon_cover,
    images: Array.isArray(episode.images)
      ? episode.images.map((u) => resolveMediaUrl(u))
      : [],
  };

  const canonicalUrl = `${SITE_URL}/${canonicalPrefix}/${encodedSlug}/bolum/${encodedEpisodeId}`;
  const seriesUrl = `${SITE_URL}/${canonicalPrefix}/${encodedSlug}`;
  const coverUrl = episode.webtoon_cover
    ? resolveMediaUrl(episode.webtoon_cover)
    : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ComicIssue",
        headline: `${cleanSeriesTitle} - ${chapterHeading}`,
        name: chapterHeading,
        issueNumber: cleanNum,
        url: canonicalUrl,
        inLanguage: "tr-TR",
        datePublished: episode.created_at,
        numberOfPages: normalizedEpisode.images.length || undefined,
        image: coverUrl,
        isPartOf: {
          "@type": "ComicSeries",
          name: cleanSeriesTitle,
          genre: kind,
          url: seriesUrl,
        },
        publisher: {
          "@type": "Organization",
          name: "Kaos Manga",
          url: SITE_URL,
          logo: {
            "@type": "ImageObject",
            url: `${SITE_URL}/logo.png`,
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Anasayfa",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: cleanSeriesTitle,
            item: seriesUrl,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: chapterHeading,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <WebtoonReadingClient
        seriesId={canonicalSlug}
        episodeId={canonicalEpisodeId}
        initialEpisode={normalizedEpisode}
        initialEpisodes={episodes}
      />
    </>
  );
}
