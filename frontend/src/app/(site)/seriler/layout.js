const TITLE = "Tüm Seriler - Webtoon, Manga ve Novel Listesi";
const DESCRIPTION =
  "Kaos Manga'daki tüm Türkçe webtoon, manga ve novel serilerinin tam listesi. Alfabetik sırala, türe göre filtrele ve okumaya hemen başla.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://kaosmanga.net/seriler" },
  openGraph: {
    title: `${TITLE} | Kaos Manga`,
    description: DESCRIPTION,
    url: "https://kaosmanga.net/seriler",
  },
  twitter: {
    card: "summary_large_image",
    title: `${TITLE} | Kaos Manga`,
    description: DESCRIPTION,
  },
};

export default function SerilerLayout({ children }) {
  return <>{children}</>;
}
