import {
  generateComicDetailMetadata,
  renderComicDetailPage,
} from "@/lib/comicRoute";

export async function generateMetadata({ params }) {
  return generateComicDetailMetadata(params.id);
}

export default async function WebtoonDetailPage({ params }) {
  return renderComicDetailPage(params.id, "webtoon");
}
