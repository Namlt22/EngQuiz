import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronLeft, Gamepad2 } from "lucide-react";
import { getTopicMeta } from "@/content/catalog";
import { TOPIC_CONTENT } from "@/content/topics";
import { availableGrammarModes } from "@/core/en-grammar-games";
import { TheoryBlocks } from "@/components/theory/TheoryBlocks";
import { LevelBadge } from "@/components/ui/LevelBadge";

export function generateStaticParams() {
  return Object.keys(TOPIC_CONTENT).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const meta = getTopicMeta((await params).slug);
  return meta ? { title: `${meta.title} (${meta.titleEn})`, description: TOPIC_CONTENT[meta.slug]?.intro } : {};
}

/** Lý thuyết một chủ điểm ngữ pháp, mở từ trò chơi ngữ pháp và phần Ngữ pháp của khoá A1. */
export default async function TheoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const meta = getTopicMeta(slug);
  const content = TOPIC_CONTENT[slug];
  if (!meta || !content) notFound();
  const hasGame = availableGrammarModes(content.questions).length > 0;

  return (
    <article className="mx-auto max-w-3xl space-y-6 pb-8">
      <Link href={hasGame ? `/games/grammar/${slug}` : "/games?tab=grammar"} className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-fg">
        <ChevronLeft className="size-4" /> Trò chơi
      </Link>
      <header className="space-y-2">
        <LevelBadge level={meta.level} />
        <h1 className="text-3xl font-extrabold leading-tight md:text-4xl">{meta.title}</h1>
        <p lang="en" className="text-lg text-muted">
          {meta.titleEn}
        </p>
      </header>
      <TheoryBlocks blocks={content.theory} />
      {hasGame && (
        <Link href={`/games/grammar/${slug}`} className="btn-primary w-full sm:w-auto">
          <Gamepad2 className="size-4" /> Chơi luyện tập
        </Link>
      )}
    </article>
  );
}
