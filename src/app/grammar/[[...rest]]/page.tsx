import { permanentRedirect } from "next/navigation";
import { TOPIC_CONTENT } from "@/content/topics";
import { theoryHref } from "@/lib/en-theory";

/** Trang ngữ pháp cũ đã bỏ (2026-11-29): /grammar/<chủ điểm> → bài lý thuyết trong mục Trò chơi; còn lại → Trò chơi ngữ pháp. */
export default async function Moved({ params }: { params: Promise<{ rest?: string[] }> }) {
  const [slug] = (await params).rest ?? [];
  permanentRedirect(slug && TOPIC_CONTENT[slug] ? theoryHref(slug) : "/games?tab=grammar");
}
