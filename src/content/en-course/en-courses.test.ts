import { describe, expect, it } from "vitest";
import { EN_COURSES, courseHref, getEnCourse, getEnCourseDay } from "./index";
import { getEnWord } from "../vocab-en";
import { TOPIC_CONTENT } from "../topics";
import { CATALOG } from "../catalog";
import { currentCourse, dayGrammar, dayWords, isCourseOpen, isDayUnlocked, nextDay } from "@/lib/en-course";
import { EN_COURSE_PARTS, type EnExtraState } from "@/lib/en-extra-store";

const empty = (): EnExtraState => ({ version: 1, games: {}, course: {} });
const finish = (s: EnExtraState, level: string, days = 20) => {
  for (let d = 1; d <= days; d++) s.course[`${level}-${d}`] = Object.fromEntries(EN_COURSE_PARTS.map((k) => [k, 100]));
};

describe("các khoá 20 ngày A1 · A2 · B1 · B2", () => {
  it("bốn khoá theo thứ tự, mỗi khoá 4 chủ đề × 5 ngày, ôn tập ngày 5/10/15/20", () => {
    expect(EN_COURSES.map((c) => c.level)).toEqual(["A1", "A2", "B1", "B2"]);
    for (const c of EN_COURSES) {
      expect(c.units, c.level).toHaveLength(4);
      expect(c.days.map((d) => d.day)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
      for (const d of c.days) {
        expect(d.id).toBe(`${c.level}-${d.day}`);
        expect(d.level).toBe(c.level);
      }
      expect(c.days.filter((d) => d.review).map((d) => d.day)).toEqual([5, 10, 15, 20]);
    }
  });

  it.each(["A2", "B1", "B2"] as const)("khoá %s dạy hoặc ôn mọi chủ điểm ngữ pháp của cấp; mỗi chủ điểm được dạy tối đa một lần", (level) => {
    const c = getEnCourse(level)!;
    const taught = c.days.filter((d) => !d.review).map((d) => d.grammar[0]);
    expect(new Set(taught).size).toBe(taught.length);
    const covered = new Set(c.days.flatMap((d) => d.grammar));
    const all = CATALOG.filter((t) => t.level === level && TOPIC_CONTENT[t.slug]).map((t) => t.slug);
    expect(all.filter((s) => !covered.has(s))).toEqual([]);
    for (const slug of covered) expect(CATALOG.find((t) => t.slug === slug)?.level, slug).toBe(level);
  });

  it("không ngày nào trùng từ trong cùng một khoá", () => {
    for (const c of EN_COURSES) {
      const words = c.days.flatMap((d) => d.words);
      expect(words.filter((w, i) => words.indexOf(w) !== i), c.level).toEqual([]);
    }
  });

  const newDays = EN_COURSES.filter((c) => c.level !== "A1").flatMap((c) => c.days);
  it.each(newDays.map((d) => [d.id, d] as const))("%s đủ 7 phần và hợp lệ", (_id, d) => {
    expect(d.words).toHaveLength(8);
    for (const w of d.words) expect(getEnWord(w), `từ "${w}" phải có trong vocab-en`).toBeDefined();
    expect(dayWords(d)).toHaveLength(8);
    const g = dayGrammar(d);
    expect(g.questions.length).toBeGreaterThanOrEqual(5);
    if (!d.review) expect(g.blocks.length).toBeGreaterThan(0);

    expect(d.listening.lines.length).toBeGreaterThanOrEqual(6);
    for (const [speaker, text] of d.listening.lines) {
      expect(speaker.length).toBeGreaterThan(0);
      expect(text).toMatch(/[.!?]$/);
    }
    for (const q of [...d.listening.questions, ...d.reading.questions]) {
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
      expect(new Set(q.options).size).toBe(q.options.length);
    }
    expect(d.listening.questions.length).toBeGreaterThanOrEqual(4);
    expect(d.reading.questions.length).toBeGreaterThanOrEqual(4);
    // Bài đọc dài dần theo cấp.
    expect(d.reading.text.split(/\s+/).length).toBeGreaterThanOrEqual({ A2: 70, B1: 90, B2: 110 }[d.level as string] ?? 40);
    expect(d.writing).toHaveLength(6);
    expect(d.speaking).toHaveLength(5);
    for (const w of [...d.writing, ...d.speaking]) expect(w.example).toMatch(/^[A-Z].*[.!?]$/);
  });

  it("tìm khoá và ngày theo cấp; đường dẫn /course/<cấp>/<ngày>", () => {
    expect(getEnCourse("a2")?.level).toBe("A2");
    expect(getEnCourse("B1")?.level).toBe("B1");
    expect(getEnCourse("b2")?.level).toBe("B2");
    expect(getEnCourse("c1")).toBeUndefined();
    expect(getEnCourseDay("B1", 7)?.id).toBe("B1-7");
    expect(courseHref("A2")).toBe("/course/a2");
    expect(courseHref("A2", 3)).toBe("/course/a2/3");
  });
});

describe("mở khoá các khoá", () => {
  it("A1 luôn mở; A2 mở khi xong A1; B1 mở khi xong A2", () => {
    const s = empty();
    expect(isCourseOpen(s, "A1")).toBe(true);
    expect(isCourseOpen(s, "A2")).toBe(false);
    expect(isDayUnlocked(s, "A2", 1)).toBe(false);
    finish(s, "A1");
    expect(isCourseOpen(s, "A2")).toBe(true);
    expect(isDayUnlocked(s, "A2", 1)).toBe(true);
    expect(isDayUnlocked(s, "A2", 2)).toBe(false);
    expect(isCourseOpen(s, "B1")).toBe(false);
    finish(s, "A2");
    expect(isCourseOpen(s, "B1")).toBe(true);
    expect(isCourseOpen(s, "B2")).toBe(false);
    finish(s, "B1");
    expect(isCourseOpen(s, "B2")).toBe(true);
  });

  it("bài kiểm tra trình độ mở thẳng khoá tương ứng (và các khoá thấp hơn)", () => {
    const s = empty();
    s.placement = { estimate: "A2", start: "B1", at: 1 };
    expect(isCourseOpen(s, "A2")).toBe(true);
    expect(isCourseOpen(s, "B1")).toBe(true);
    expect(currentCourse(s).level).toBe("B1");
  });

  it("khoá đang học dở vẫn mở dù làm lại bài kiểm tra ra cấp thấp hơn", () => {
    const s = empty();
    s.course["B1-1"] = { words: 100 };
    s.placement = { estimate: null, start: "A1", at: 2 };
    expect(isCourseOpen(s, "B1")).toBe(true);
  });

  it("khoá nên học: khoá cao nhất đang học dở, nếu chưa thì khoá đầu tiên chưa xong", () => {
    const s = empty();
    expect(currentCourse(s).level).toBe("A1");
    finish(s, "A1");
    expect(currentCourse(s).level).toBe("A2");
    s.course["A2-1"] = { words: 90 };
    expect(currentCourse(s).level).toBe("A2");
    expect(nextDay(s, "A2").day).toBe(1);
  });
});
