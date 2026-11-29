import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EN_COURSES, getEnCourse } from "@/content/en-course";
import { CourseHome } from "@/components/en-course/CourseHome";

export function generateStaticParams() {
  return EN_COURSES.map((c) => ({ level: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ level: string }> }): Promise<Metadata> {
  const c = getEnCourse((await params).level);
  return c ? { title: `Khoá ${c.level} ${c.days.length} ngày`, description: `Khoá tiếng Anh ${c.level} (${c.title.vi}): ${c.units.map((u) => u.title.vi).join(", ")}.` } : {};
}

export default async function Page({ params }: { params: Promise<{ level: string }> }) {
  const { level } = await params;
  const c = getEnCourse(level);
  if (!c || c.slug !== level) notFound();
  return <CourseHome level={c.level} />;
}
