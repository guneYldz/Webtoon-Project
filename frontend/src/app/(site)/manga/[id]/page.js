import {
  generateComicDetailMetadata,
  renderComicDetailPage,
} from "@/lib/comicRoute";

export async function generateMetadata({ params }) {
  return generateComicDetailMetadata(params.id);
}

export default async function MangaDetailPage({ params }) {
  return renderComicDetailPage(params.id, "manga");
}
