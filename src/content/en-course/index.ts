import { A1_UNIT1 } from "./a1-unit1";
import { A1_UNIT2 } from "./a1-unit2";
import { A1_UNIT3 } from "./a1-unit3";
import { A1_UNIT4 } from "./a1-unit4";
import { A2_UNIT1 } from "./a2-unit1";
import { A2_UNIT2 } from "./a2-unit2";
import { A2_UNIT3 } from "./a2-unit3";
import { A2_UNIT4 } from "./a2-unit4";
import { B1_UNIT1 } from "./b1-unit1";
import { B1_UNIT2 } from "./b1-unit2";
import { B1_UNIT3 } from "./b1-unit3";
import { B1_UNIT4 } from "./b1-unit4";
import { B2_UNIT1 } from "./b2-unit1";
import { B2_UNIT2 } from "./b2-unit2";
import { B2_UNIT3 } from "./b2-unit3";
import { B2_UNIT4 } from "./b2-unit4";
import type { CourseDay, CourseUnit } from "./types";

export * from "./types";

export type CourseLevel = "A1" | "A2" | "B1" | "B2";

export interface EnCourse {
  level: CourseLevel;
  /** Đoạn đường dẫn: /course/<slug>. */
  slug: string;
  title: { vi: string; en: string };
  emoji: string;
  units: CourseUnit[];
  days: CourseDay[];
}

const course = (level: CourseLevel, title: EnCourse["title"], emoji: string, units: CourseUnit[]): EnCourse => ({
  level,
  slug: level.toLowerCase(),
  title,
  emoji,
  units,
  days: units.flatMap((u) => u.days),
});

/** Các khoá 20 ngày của khoá tiếng Anh, theo thứ tự học (trang /course). */
export const EN_COURSES: EnCourse[] = [
  course("A1", { vi: "Khởi đầu", en: "Beginner" }, "🌱", [A1_UNIT1, A1_UNIT2, A1_UNIT3, A1_UNIT4]),
  course("A2", { vi: "Sơ cấp", en: "Elementary" }, "🌿", [A2_UNIT1, A2_UNIT2, A2_UNIT3, A2_UNIT4]),
  course("B1", { vi: "Trung cấp", en: "Intermediate" }, "🌳", [B1_UNIT1, B1_UNIT2, B1_UNIT3, B1_UNIT4]),
  course("B2", { vi: "Trung cao cấp", en: "Upper-intermediate" }, "🏔️", [B2_UNIT1, B2_UNIT2, B2_UNIT3, B2_UNIT4]),
];

export const COURSE_LEVELS = EN_COURSES.map((c) => c.level);
export const isCourseLevel = (v: string): v is CourseLevel => (COURSE_LEVELS as string[]).includes(v);

export const getEnCourse = (levelOrSlug: string): EnCourse | undefined => EN_COURSES.find((c) => c.level === levelOrSlug.toUpperCase());
export const getEnCourseDay = (level: CourseLevel, day: number) => getEnCourse(level)?.days.find((d) => d.day === day);
export const courseHref = (level: CourseLevel, day?: number) => `/course/${level.toLowerCase()}${day ? `/${day}` : ""}`;

/** Khoá A1 (giữ tên cũ cho chỗ cần riêng A1). */
export const EN_COURSE_UNITS = EN_COURSES[0].units;
export const EN_COURSE_DAYS = EN_COURSES[0].days;
