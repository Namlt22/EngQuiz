import type { Metadata } from "next";
import { CoursesOverview } from "@/components/en-course/CoursesOverview";

export const metadata: Metadata = {
  title: "Khoá học tiếng Anh",
  description: "Các khoá tiếng Anh 20 ngày A1, A2, B1, B2: mỗi ngày từ vựng, ngữ pháp, nghe, đọc, viết, nói.",
};

export default function Page() {
  return <CoursesOverview />;
}
