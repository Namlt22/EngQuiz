"use client";

import Link from "next/link";
import { CheckCircle2, Lock, Target } from "lucide-react";
import { EN_COURSE_DAYS, EN_COURSE_UNITS } from "@/content/en-course";
import { isDayDone, isDayUnlocked, nextDay, partsDone } from "@/lib/en-course";
import { useEnExtra } from "@/lib/en-extra-store";
import { ProgressBar } from "@/components/ui/ProgressBar";

export function CourseHome() {
  const extra = useEnExtra();
  const done = EN_COURSE_DAYS.filter((d) => isDayDone(extra, d.id)).length;
  const current = nextDay(extra);

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 p-6 text-white shadow-xl shadow-violet-500/25 md:p-8">
        <div aria-hidden className="pointer-events-none absolute -right-12 -top-16 size-60 rounded-full bg-white/10" />
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div className="min-w-56 flex-1 space-y-4">
            <h1 className="text-3xl font-extrabold md:text-4xl">Khoá A1 20 ngày</h1>
            <div className="max-w-sm">
              <ProgressBar value={(done / EN_COURSE_DAYS.length) * 100} label="Tiến độ khoá A1" className="bg-white/25" barClassName="bg-white" />
              <p className="mt-2 text-sm font-bold text-white/85">
                {done}/{EN_COURSE_DAYS.length} ngày
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={`/a1-course/${current.day}`} className="btn bg-white text-violet-700 shadow-lg hover:bg-white/90">
              Ngày {current.day} · {current.title.vi}
            </Link>
            <Link href="/level-test" className="btn bg-white/15 text-white ring-1 ring-white/40 hover:bg-white/25">
              <Target className="size-4" /> Kiểm tra trình độ
            </Link>
          </div>
        </div>
      </section>

      {EN_COURSE_UNITS.map((u) => (
        <section key={u.unit} className="space-y-3">
          <h2 className="text-lg font-extrabold">{u.title.vi}</h2>
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {u.days.map((d) => {
              const open = isDayUnlocked(extra, d.day);
              const isDone = isDayDone(extra, d.id);
              const n = partsDone(extra, d.id).length;
              const cls = `${open ? "card-link" : "card opacity-55"} flex h-full flex-col p-4 ${current.id === d.id && !isDone ? "ring-2 ring-primary" : ""} ${isDone ? "bg-success-soft/40" : ""}`;
              const inner = (
                <>
                  <div className="flex items-center justify-between text-xs font-bold text-muted">
                    <span className={`grid size-8 place-items-center rounded-xl text-sm ${isDone ? "bg-success text-white" : current.id === d.id ? "bg-primary text-primary-fg" : "bg-surface-2"}`}>{d.day}</span>
                    {isDone ? <CheckCircle2 className="size-4 text-success" /> : !open && <Lock className="size-4" />}
                  </div>
                  <p className="mt-2 font-bold leading-snug">{d.title.vi}</p>
                  {open && !isDone && n > 0 && <p className="mt-auto pt-2 text-xs font-semibold text-primary">{n}/6</p>}
                </>
              );
              return (
                <li key={d.id}>
                  {open ? (
                    <Link href={`/a1-course/${d.day}`} className={cls}>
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
