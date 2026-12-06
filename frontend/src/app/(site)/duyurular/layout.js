const TITLE = "Duyurular";
const DESCRIPTION =
  "Kaos Manga site duyuruları: yeni webtoon, manga ve novel eklemeleri, güncellemeler ve ekip haberleri.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://kaosmanga.net/duyurular" },
  openGraph: {
    title: `${TITLE} | Kaos Manga`,
    description: DESCRIPTION,
    url: "https://kaosmanga.net/duyurular",
  },
  twitter: {
    card: "summary_large_image",
    title: `${TITLE} | Kaos Manga`,
    description: DESCRIPTION,
  },
};

export default function DuyurularLayout({ children }) {
  return children;
}
