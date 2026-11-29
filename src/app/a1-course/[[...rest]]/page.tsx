import { permanentRedirect } from "next/navigation";

/** Đường dẫn cũ của khoá A1 (trước khi có nhiều khoá): /a1-course[/ngày] → /course/a1[/ngày]. */
export default async function Moved({ params }: { params: Promise<{ rest?: string[] }> }) {
  const [day] = (await params).rest ?? [];
  permanentRedirect(day && /^\d+$/.test(day) ? `/course/a1/${day}` : "/course/a1");
}
