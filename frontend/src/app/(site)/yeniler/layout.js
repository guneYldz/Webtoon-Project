const TITLE = "Yeniler - Yeni Webtoon, Manga ve Novel";
const DESCRIPTION =
  "Kaos Manga'ya eklenen en yeni webtoon, manga ve novel serileri. Yeni bölümler ve taze çeviriler burada.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://kaosmanga.net/yeniler" },
  openGraph: {
    title: `${TITLE} | Kaos Manga`,
    description: DESCRIPTION,
    url: "https://kaosmanga.net/yeniler",
  },
  twitter: {
    card: "summary_large_image",
    title: `${TITLE} | Kaos Manga`,
    description: DESCRIPTION,
  },
};

export default function YenilerLayout({ children }) {
  return children;
}
