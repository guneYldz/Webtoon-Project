const TITLE = "Keşfet - Webtoon, Manga ve Novel Ara";
const DESCRIPTION =
  "Kaos Manga arşivinde tür, isim ve kategoriye göre webtoon, manga ve novel ara. Aksiyon, fantastik, romantizm ve daha fazlası; hemen keşfet!";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://kaosmanga.net/kesfet" },
  openGraph: {
    title: `${TITLE} | Kaos Manga`,
    description: DESCRIPTION,
    url: "https://kaosmanga.net/kesfet",
  },
  twitter: {
    card: "summary_large_image",
    title: `${TITLE} | Kaos Manga`,
    description: DESCRIPTION,
  },
};

export default function KesfetLayout({ children }) {
  return <>{children}</>;
}
