import { permanentRedirect } from "next/navigation";

/** Trang tiếng Anh cũ đã bỏ (2026-11-29): chuyển link cũ sang tính năng mới. */
export default function Moved() {
  permanentRedirect("/level-test");
}
