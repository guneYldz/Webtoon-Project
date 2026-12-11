import {
  generateComicEpisodeMetadata,
  renderComicEpisodePage,
} from "@/lib/comicRoute";

export async function generateMetadata({ params }) {
  return generateComicEpisodeMetadata(params.id, params.episodeId);
}

export default async function MangaReadingPage({ params }) {
  return renderComicEpisodePage(params.id, params.episodeId, "manga");
}
