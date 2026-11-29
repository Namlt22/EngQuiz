import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EN_COURSES, getEnCourse } from "@/content/en-course";
import { dayGrammar, dayWords } from "@/lib/en-course";
import { DayPlayer } from "@/components/en-course/DayPlayer";

export function generateStaticParams() {
  return EN_COURSES.flatMap((c) => c.days.map((d) => ({ level: c.slug, day: String(d.day) })));
}

async function find(params: Promise<{ level: string; day: string }>) {
  const { level, day } = await params;
  const c = getEnCourse(level);
  const d = c?.slug === level ? c.days.find((x) => String(x.day) === day) : undefined;
  return c && d ? { c, d } : null;
}

export async function generateMetadata({ params }: { params: Promise<{ level: string; day: string }> }): Promise<Metadata> {
  const f = await find(params);
  return { title: f ? `${f.c.level} · Ngày ${f.d.day}: ${f.d.title.vi}` : "Khoá học" };
}

export default async function Page({ params }: { params: Promise<{ level: string; day: string }> }) {
  const f = await find(params);
  if (!f) notFound();
  const { c, d } = f;
  const unit = c.units.find((u) => u.unit === d.unit)!;
  // Ghép sẵn ở server: trình duyệt chỉ nhận 8 từ và vài câu ngữ pháp của ngày này.
  return <DayPlayer level={c.level} day={d} unitTitle={unit.title.vi} totalDays={c.days.length} words={dayWords(d)} grammar={dayGrammar(d)} />;
}
