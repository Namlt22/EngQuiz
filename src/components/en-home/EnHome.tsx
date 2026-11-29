"use client";

/**
 * Trang chủ khoá tiếng Anh ("/"): một việc chính hôm nay (ngày tiếp theo của khoá A1), số liệu ngắn,
 * trình độ, lối vào nhanh các tính năng và vài trò chơi gợi ý theo trình độ.
 */
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowRight, Bot, CheckCircle2, Flame, Gamepad2, GraduationCap, NotebookPen, Puzzle, Repeat, Star, Target, Trophy } from "lucide-react";
import { EN_COURSES, courseHref } from "@/content/en-course";
import { EN_VOCAB_TOPICS } from "@/content/vocab-en";
import { dayNumber } from "@/core/srs";
import { currentCourse, daysDone as countDaysDone, isCourseDone, nextDay, partsDone } from "@/lib/en-course";
import { EN_COURSE_PARTS, useEnExtra } from "@/lib/en-extra-store";
import { useProgress } from "@/lib/progress";
import { buildReviewQueue } from "@/lib/review-queue";
import { useHydrated } from "@/lib/roadmap-store";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { LevelBadge } from "@/components/ui/LevelBadge";

function greeting(hour: number) {
  if (hour < 11) return "Chào buổi sáng";
  if (hour < 14) return "Chào buổi trưa";
  if (hour < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

function Stat({ icon: Icon, value, label, tone }: { icon: typeof Flame; value: string | number; label: string; tone: string }) {
  return (
    <div className="card flex items-center gap-3 p-4">
      <span className={`icon-tile size-11 ${tone}`}>
        <Icon className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block text-xl font-extrabold leading-none">{value}</span>
        <span className="mt-1 block truncate text-xs font-semibold text-muted">{label}</span>
      </span>
    </div>
  );
}

const QUICK = [
  { href: "/games", label: "Trò chơi từ vựng", icon: Gamepad2, tone: "bg-primary-soft text-primary" },
  { href: "/games?tab=grammar", label: "Trò chơi ngữ pháp", icon: Puzzle, tone: "bg-accent-soft text-accent" },
  { href: "/review", label: "Ôn thẻ", icon: Repeat, tone: "bg-success-soft text-success" },
  { href: "/notebook", label: "Sổ tay", icon: NotebookPen, tone: "bg-warning-soft text-warning" },
  { href: "/chat", label: "Trò chuyện AI", icon: Bot, tone: "bg-primary-soft text-primary" },
] as const;

export function EnHome() {
  const hydrated = useHydrated();
  const extra = useEnExtra();
  const p = useProgress("en");
  const { data: session } = useSession();

  if (!hydrated) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="card h-56 animate-pulse" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="card h-20 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const course = currentCourse(extra);
  const total = course.days.length;
  const daysDone = countDaysDone(extra, course.level);
  // Xong mọi khoá (khoá hiện tại là khoá cuối và đã xong).
  const finished = isCourseDone(extra, course.level) && course.level === EN_COURSES[EN_COURSES.length - 1].level;
  const today = nextDay(extra, course.level);
  const todayParts = partsDone(extra, today.id).length;
  const due = buildReviewQueue(p.srs, p.notebook ?? [], dayNumber()).length;
  const placement = extra.placement;
  const name = session?.user?.name?.split(" ").slice(-1)[0];

  const level = placement?.start ?? "A1";
  const played = (id: string) => Object.keys(extra.games).some((k) => k.startsWith(`vocab:${id}:`));
  const atLevel = EN_VOCAB_TOPICS.filter((t) => t.level === level);
  const suggested = [...atLevel.filter((t) => !played(t.id)), ...atLevel.filter((t) => played(t.id))].slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Việc chính hôm nay */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 p-6 text-white shadow-xl shadow-violet-500/25 md:p-8">
        <div aria-hidden className="pointer-events-none absolute -right-10 -top-16 size-64 rounded-full bg-white/10" />
        <div aria-hidden className="pointer-events-none absolute -bottom-20 right-24 size-48 rounded-full bg-white/10" />
        <div className="relative space-y-5">
          <p className="font-semibold text-white/85">
            {greeting(new Date().getHours())}
            {name ? `, ${name}` : ""} 👋
          </p>
          {finished ? (
            <>
              <h1 className="text-3xl font-extrabold md:text-4xl">Bạn đã hoàn thành mọi khoá học! 🎉</h1>
              <div className="flex flex-wrap gap-3">
                <Link href="/level-test" className="btn bg-white text-violet-700 shadow-lg hover:bg-white/90">
                  <Target className="size-4" /> Kiểm tra trình độ
                </Link>
                <Link href="/games" className="btn bg-white/15 text-white ring-1 ring-white/40 hover:bg-white/25">
                  <Gamepad2 className="size-4" /> Chơi tiếp
                </Link>
              </div>
            </>
          ) : (
            <>
              <div>
                <p className="text-sm font-bold uppercase tracking-wider text-white/75">Khoá {course.level} · Ngày {today.day}/{total}</p>
                <h1 className="mt-1 text-3xl font-extrabold md:text-4xl">{today.title.vi}</h1>
                <p lang="en" className="mt-1 font-semibold text-white/80">
                  {today.title.en}
                </p>
              </div>
              <div className="flex max-w-md items-center gap-1.5" aria-label={`Đã xong ${todayParts}/${EN_COURSE_PARTS.length} phần`}>
                {EN_COURSE_PARTS.map((k, i) => (
                  <span key={k} className={`h-2 flex-1 rounded-full ${i < todayParts ? "bg-white" : "bg-white/30"}`} />
                ))}
              </div>
              <Link href={courseHref(course.level, today.day)} className="btn bg-white px-6 text-base text-violet-700 shadow-lg hover:bg-white/90">
                {todayParts ? "Học tiếp" : "Bắt đầu học"} <ArrowRight className="size-5" />
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Số liệu */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="Tiến độ">
        <Stat icon={Flame} value={p.streak} label="Ngày liên tiếp" tone="bg-accent-soft text-accent" />
        <Stat icon={Star} value={p.xp} label="Điểm XP" tone="bg-primary-soft text-primary" />
        <Stat icon={GraduationCap} value={`${daysDone}/${total}`} label={`Ngày khoá ${course.level}`} tone="bg-success-soft text-success" />
        <Stat icon={Repeat} value={due} label="Thẻ cần ôn" tone="bg-warning-soft text-warning" />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          {/* Lối vào nhanh */}
          <section className="space-y-3">
            <h2 className="text-lg font-extrabold">Luyện thêm</h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {QUICK.map(({ href, label, icon: Icon, tone }) => (
                <li key={href} className="last:col-span-2 sm:last:col-span-1">
                  <Link href={href} className="card-link flex h-full flex-col items-start gap-3 p-4">
                    <span className={`icon-tile ${tone}`}>
                      <Icon className="size-6" />
                    </span>
                    <span className="font-bold leading-tight">{label}</span>
                    {href === "/review" && due > 0 && <span className="chip mt-auto bg-success-soft text-success">{due} thẻ</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Trò chơi gợi ý */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">Trò chơi cho bạn</h2>
              <Link href="/games" className="text-sm font-bold text-primary hover:underline">
                Xem tất cả
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {suggested.map((t) => (
                <li key={t.id}>
                  <Link href={`/games/vocab/${t.id}`} className="card-link flex h-full flex-col p-4">
                    <span className="text-4xl" aria-hidden>
                      {t.emoji}
                    </span>
                    <span className="mt-3 font-bold leading-tight">{t.title}</span>
                    <span className="mt-auto flex items-center justify-between pt-3">
                      <LevelBadge level={t.level} />
                      {played(t.id) && <CheckCircle2 className="size-4 text-success" aria-label="Đã chơi" />}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Trình độ */}
        <aside className="space-y-3">
          <h2 className="text-lg font-extrabold">Trình độ</h2>
          <div className="card space-y-4 p-5">
            {placement ? (
              <>
                <div className="flex items-center gap-3">
                  <span className="icon-tile bg-primary-soft text-primary">
                    <Trophy className="size-6" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-muted">Ước tính</p>
                    <p className="text-2xl font-extrabold">{placement.estimate ?? "Dưới A1"}</p>
                  </div>
                </div>
                <div>
                  <ProgressBar value={(daysDone / total) * 100} label={`Tiến độ khoá ${course.level}`} />
                  <p className="mt-1.5 text-xs font-semibold text-muted">Khoá {course.level} · {daysDone}/{total} ngày</p>
                </div>
                <Link href="/level-test" className="btn-ghost w-full">
                  <Target className="size-4" /> Làm lại bài kiểm tra
                </Link>
              </>
            ) : (
              <>
                <span className="icon-tile animate-float bg-accent-soft text-accent">
                  <Target className="size-6" />
                </span>
                <p className="text-lg font-extrabold leading-snug">Bạn đang ở trình độ nào?</p>
                <p className="text-sm text-muted">20 câu · khoảng 5 phút</p>
                <Link href="/level-test" className="btn-primary w-full">
                  Kiểm tra ngay <ArrowRight className="size-4" />
                </Link>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
