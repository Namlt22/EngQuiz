"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock, Target } from "lucide-react";
import { EN_COURSES, courseHref } from "@/content/en-course";
import { currentCourse, daysDone, isCourseDone, isCourseOpen } from "@/lib/en-course";
import { useEnExtra } from "@/lib/en-extra-store";
import { useHydrated } from "@/lib/roadmap-store";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { LevelBadge } from "@/components/ui/LevelBadge";

/** Trang /course: các khoá 20 ngày theo cấp, khoá nên học được làm nổi bật. */
export function CoursesOverview() {
  const extra = useEnExtra();
  const hydrated = useHydrated();
  const current = currentCourse(extra);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">Khoá học 📚</h1>
        <Link href="/level-test" className="btn-ghost">
          <Target className="size-4" /> Kiểm tra trình độ
        </Link>
      </header>

      <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {EN_COURSES.map((c) => {
          const open = isCourseOpen(extra, c.level);
          const finished = isCourseDone(extra, c.level);
          const done = daysDone(extra, c.level);
          const isCurrent = hydrated && c.level === current.level && !finished;
          return (
            <li key={c.level}>
              <Link
                href={courseHref(c.level)}
                className={`card-link flex h-full flex-col gap-4 p-6 ${isCurrent ? "ring-2 ring-primary" : ""} ${open ? "" : "opacity-70"}`}
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-14 place-items-center rounded-2xl bg-surface-2 text-3xl" aria-hidden>
                    {c.emoji}
                  </span>
                  {finished ? <CheckCircle2 className="size-6 text-success" aria-label="Đã xong" /> : !open && <Lock className="size-5 text-muted" aria-label="Chưa mở" />}
                </div>
                <div>
                  <LevelBadge level={c.level} />
                  <h2 className="mt-2 text-xl font-extrabold">
                    Khoá {c.level} · {c.title.vi}
                  </h2>
                  <p className="text-sm text-muted">
                    {c.days.length} ngày · {c.units.map((u) => u.title.vi).join(" · ")}
                  </p>
                </div>
                <div className="mt-auto space-y-3">
                  <div>
                    <ProgressBar value={(done / c.days.length) * 100} label={`Tiến độ khoá ${c.level}`} />
                    <p className="mt-1.5 text-xs font-semibold text-muted">
                      {done}/{c.days.length} ngày
                    </p>
                  </div>
                  {isCurrent && (
                    <span className="btn-primary w-full">
                      {done ? "Học tiếp" : "Bắt đầu"} <ArrowRight className="size-4" />
                    </span>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
