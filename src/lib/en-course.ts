/**
 * Các khoá 20 ngày (A1, A2, B1) của khoá tiếng Anh: ghép nội dung một ngày từ các nguồn có sẵn, và tính tiến độ.
 * - Từ vựng: từ trong src/content/vocab-en.
 * - Ngữ pháp: lý thuyết rút gọn + câu luyện lấy từ chủ điểm ngữ pháp tương ứng.
 * Logic thuần để test được; tiến độ lưu ở src/lib/en-extra-store.ts (khoá = id ngày, vd "A2-3").
 */
import { EN_COURSES, getEnCourse, type CourseDay, type CourseLevel, type EnCourse } from "@/content/en-course";
import { getTopicMeta } from "@/content/catalog";
import { TOPIC_CONTENT } from "@/content/topics";
import type { LevelCode, Question, TheoryBlock } from "@/content/types";
import { getEnWord } from "@/content/vocab-en";
import { toGameWord, type GameWord } from "@/core/en-vocab-games";
import { EN_COURSE_PARTS, type EnCoursePart, type EnExtraState } from "./en-extra-store";

/** Dạng câu gọn, hợp làm nhanh trong buổi học (bỏ viết lại câu, nối). */
const PRACTICE_TYPES = new Set<Question["type"]>(["mcq", "gap_fill", "verb_form", "error_id", "word_order"]);
export const LESSON_QUESTIONS = 5;

export function dayWords(day: CourseDay): GameWord[] {
  return day.words.flatMap((w) => {
    const e = getEnWord(w);
    return e ? [toGameWord(e)] : [];
  });
}

export interface DayGrammar {
  topics: { slug: string; title: string; titleEn: string }[];
  /** Lý thuyết rút gọn (ngày ôn tập: rỗng, chỉ dẫn link về từng chủ điểm). */
  blocks: TheoryBlock[];
  questions: Question[];
}

const practiceQuestions = (slug: string) => (TOPIC_CONTENT[slug]?.questions ?? []).filter((q) => PRACTICE_TYPES.has(q.type));

export function dayGrammar(day: CourseDay): DayGrammar {
  const topics = day.grammar.map((slug) => {
    const m = getTopicMeta(slug)!;
    return { slug, title: m.title, titleEn: m.titleEn };
  });
  if (!day.review) {
    const slug = day.grammar[0];
    const theory = TOPIC_CONTENT[slug]?.theory ?? [];
    const pick = (types: TheoryBlock["type"][]) => theory.find((b) => types.includes(b.type));
    const blocks = [pick(["summary"]), pick(["formula", "table"]), pick(["usage"])].filter((b): b is TheoryBlock => Boolean(b));
    return { topics, blocks, questions: practiceQuestions(slug).slice(0, LESSON_QUESTIONS) };
  }
  // Ôn tập: 2 câu mỗi chủ điểm, ưu tiên câu chưa dùng trong ngày học chủ điểm đó.
  const questions = day.grammar.flatMap((slug) => {
    const all = practiceQuestions(slug);
    return [...all.slice(LESSON_QUESTIONS), ...all].slice(0, 2);
  });
  return { topics, blocks: [], questions };
}

/* ---------------- Tiến độ & mở khoá ---------------- */

export const isDayDone = (s: EnExtraState, dayId: string) => EN_COURSE_PARTS.every((k) => s.course[dayId]?.[k] !== undefined);
export const partsDone = (s: EnExtraState, dayId: string): EnCoursePart[] => EN_COURSE_PARTS.filter((k) => s.course[dayId]?.[k] !== undefined);

const LEVEL_ORDER: LevelCode[] = ["A1", "A2", "B1", "B2", "C1"];
const rank = (l: LevelCode) => LEVEL_ORDER.indexOf(l);
const courseOf = (level: CourseLevel) => getEnCourse(level)!;

export const daysDone = (s: EnExtraState, level: CourseLevel) => courseOf(level).days.filter((d) => isDayDone(s, d.id)).length;
export const isCourseDone = (s: EnExtraState, level: CourseLevel) => daysDone(s, level) === courseOf(level).days.length;

/**
 * Khoá được mở khi: là khoá A1; hoặc đã xong khoá liền trước; hoặc bài kiểm tra trình độ xếp từ cấp này trở lên;
 * hoặc đã học dở khoá này (giữ mở cả khi làm lại bài kiểm tra ra cấp thấp hơn).
 */
export function isCourseOpen(s: EnExtraState, level: CourseLevel): boolean {
  const i = EN_COURSES.findIndex((c) => c.level === level);
  if (i <= 0) return true;
  if (isCourseDone(s, EN_COURSES[i - 1].level)) return true;
  if (s.placement && rank(s.placement.start) >= rank(level)) return true;
  return courseOf(level).days.some((d) => s.course[d.id] !== undefined);
}

/** Ngày 1 mở khi khoá mở; ngày sau mở khi ngày trước đã xong cả 6 phần. */
export const isDayUnlocked = (s: EnExtraState, level: CourseLevel, day: number) =>
  day <= 1 ? isCourseOpen(s, level) : isDayDone(s, `${level}-${day - 1}`);

/** Ngày nên học tiếp trong một khoá: ngày đầu tiên chưa xong. */
export function nextDay(s: EnExtraState, level: CourseLevel = "A1"): CourseDay {
  const days = courseOf(level).days;
  return days.find((d) => !isDayDone(s, d.id)) ?? days[days.length - 1];
}

/** Khoá nên học bây giờ: khoá mở cao nhất đang học dở; chưa có thì khoá đầu tiên mở mà chưa xong. */
export function currentCourse(s: EnExtraState): EnCourse {
  const open = EN_COURSES.filter((c) => isCourseOpen(s, c.level) && !isCourseDone(s, c.level));
  const started = open.filter((c) => c.days.some((d) => s.course[d.id] !== undefined));
  const fromPlacement = s.placement ? open.find((c) => c.level === s.placement!.start) : undefined;
  return started[started.length - 1] ?? fromPlacement ?? open[0] ?? EN_COURSES[EN_COURSES.length - 1];
}
