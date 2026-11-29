"use client";

import Link from "next/link";
import { CheckCircle2, ChevronLeft, Lock, Target } from "lucide-react";
import { courseHref, getEnCourse, type CourseLevel } from "@/content/en-course";
import { daysDone, isCourseOpen, isDayDone, isDayUnlocked, nextDay, partsDone } from "@/lib/en-course";
import { useEnExtra } from "@/lib/en-extra-store";
import { ProgressBar } from "@/components/ui/ProgressBar";

/** Trang một khoá 20 ngày (/course/a1, /course/a2, /course/b1). */
export function CourseHome({ level }: { level: CourseLevel }) {
  const course = getEnCourse(level)!;
  const extra = useEnExtra();
  const done = daysDone(extra, level);
  const current = nextDay(extra, level);
  const open = isCourseOpen(extra, level);
  const total = course.days.length;

  return (
    <div className="space-y-6">
      <Link href="/course" className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-fg">
        <ChevronLeft className="size-4" /> Khoá học
      </Link>

      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 p-6 text-white shadow-xl shadow-violet-500/25 md:p-8">
        <div aria-hidden className="pointer-events-none absolute -right-12 -top-16 size-60 rounded-full bg-white/10" />
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div className="min-w-56 flex-1 space-y-4">
            <p className="text-sm font-bold uppercase tracking-wider text-white/75">
              {course.emoji} {course.title.vi} · {course.title.en}
            </p>
            <h1 className="text-3xl font-extrabold md:text-4xl">
              Khoá {level} {total} ngày
            </h1>
            <div className="max-w-sm">
              <ProgressBar value={(done / total) * 100} label={`Tiến độ khoá ${level}`} className="bg-white/25" barClassName="bg-white" />
              <p className="mt-2 text-sm font-bold text-white/85">
                {done}/{total} ngày
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {open && (
              <Link href={courseHref(level, current.day)} className="btn bg-white text-violet-700 shadow-lg hover:bg-white/90">
                Ngày {current.day} · {current.title.vi}
              </Link>
            )}
            <Link href="/level-test" className="btn bg-white/15 text-white ring-1 ring-white/40 hover:bg-white/25">
              <Target className="size-4" /> Kiểm tra trình độ
            </Link>
          </div>
        </div>
      </section>

      {!open && (
        <p className="card flex items-center gap-3 p-4 text-sm font-semibold text-muted">
          <Lock className="size-5 shrink-0" /> Mở khi xong khoá trước hoặc khi bài kiểm tra trình độ xếp bạn vào {level}.
        </p>
      )}

      {course.units.map((u) => (
        <section key={u.unit} className="space-y-3">
          <h2 className="text-lg font-extrabold">{u.title.vi}</h2>
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {u.days.map((d) => {
              const unlocked = isDayUnlocked(extra, level, d.day);
              const isDone = isDayDone(extra, d.id);
              const n = partsDone(extra, d.id).length;
              const isCurrent = open && current.id === d.id && !isDone;
              const cls = `${unlocked ? "card-link" : "card opacity-55"} flex h-full flex-col p-4 ${isCurrent ? "ring-2 ring-primary" : ""} ${isDone ? "bg-success-soft/40" : ""}`;
              const inner = (
                <>
                  <div className="flex items-center justify-between text-xs font-bold text-muted">
                    <span className={`grid size-8 place-items-center rounded-xl text-sm ${isDone ? "bg-success text-white" : isCurrent ? "bg-primary text-primary-fg" : "bg-surface-2"}`}>{d.day}</span>
                    {isDone ? <CheckCircle2 className="size-4 text-success" /> : !unlocked && <Lock className="size-4" />}
                  </div>
                  <p className="mt-2 font-bold leading-snug">{d.title.vi}</p>
                  {unlocked && !isDone && n > 0 && <p className="mt-auto pt-2 text-xs font-semibold text-primary">{n}/6</p>}
                </>
              );
              return (
                <li key={d.id}>
                  {unlocked ? (
                    <Link href={courseHref(level, d.day)} className={cls}>
                      {inner}
                    </Link>
                  ) : (
                    <div className={cls}>{inner}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
