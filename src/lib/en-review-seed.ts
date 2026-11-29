/**
 * Đưa từ vừa học trong khoá A1 vào "Ôn thẻ hôm nay" (bộ SRS dùng chung, chỉ gọi API công khai của lib/progress).
 * Chỉ thêm từ chưa có thẻ: làm lại bài kiểm tra từ vựng không đẩy lịch ôn của thẻ đã có.
 */
import { decodeSrs } from "@/core/srs";
import { getProgressState, progressActions } from "@/lib/progress";

export function seedReviewCards(results: readonly { wordId: string; correct: boolean }[]): number {
  const known = decodeSrs(getProgressState("en").srs);
  let added = 0;
  for (const r of results) {
    if (known.has(r.wordId)) continue;
    // Sai → "again": thẻ đến hạn ngay hôm sau; đúng → "good".
    progressActions.reviewWord(r.wordId, r.correct ? "good" : "again");
    known.set(r.wordId, { box: 0, due: 0 });
    added++;
  }
  return added;
}
