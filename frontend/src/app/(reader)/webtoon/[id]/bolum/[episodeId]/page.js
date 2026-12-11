import {
  generateComicEpisodeMetadata,
  renderComicEpisodePage,
} from "@/lib/comicRoute";

export async function generateMetadata({ params }) {
  return generateComicEpisodeMetadata(params.id, params.episodeId);
}

export default async function WebtoonReadingPage({ params }) {
  return renderComicEpisodePage(params.id, params.episodeId, "webtoon");
}
