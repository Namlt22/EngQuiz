import { describe, expect, it } from "vitest";
import { NAV_EN, NAV_ZH, isSessionRoute } from "./nav-items";

describe("màn hình đang làm bài (ẩn thanh tab dưới)", () => {
  it("nhận các trang làm bài của cả hai khoá", () => {
    for (const p of ["/zh/dictation/d1-greeting", "/zh/mock/hsk1", "/review", "/zh/review", "/zh/sentences/zh-ma", "/course/a1/3", "/course/b1/20", "/games/vocab/food", "/games/grammar/to-be", "/level-test"]) {
      expect(isSessionRoute(p), p).toBe(true);
    }
  });

  it("không ẩn ở trang danh sách hay trang chủ", () => {
    for (const p of ["/", "/zh", "/quiz", "/dictation", "/zh/dictation", "/zh/mock", "/reading/my-family", "/reviews", "/sentences", "/course", "/course/a2", "/games", "/games/grammar/to-be/theory"]) {
      expect(isSessionRoute(p), p).toBe(false);
    }
  });
});

describe("menu", () => {
  it("tiếng Trung giữ khung Hôm nay · Lộ trình · Học · Luyện · Sổ tay", () => {
    expect(NAV_ZH.map((e) => e.label)).toEqual(["Hôm nay", "Lộ trình", "Học", "Luyện", "Sổ tay"]);
  });

  it("tiếng Anh chỉ còn các tính năng mới cùng Ôn thẻ, Sổ tay, Trò chuyện AI", () => {
    const hrefs = NAV_EN.flatMap((e) => (e.kind === "link" ? [e.href] : e.items.map((i) => i.href)));
    expect(hrefs.sort()).toEqual(["/", "/chat", "/course", "/games", "/level-test", "/notebook", "/review"]);
  });

  it("không còn Cấp độ / Lý thuyết; thi thử HSK là một mục", () => {
    const hrefs = [...NAV_EN, ...NAV_ZH].flatMap((e) => (e.kind === "link" ? [e.href] : e.items.map((i) => i.href)));
    expect(hrefs).not.toContain("/levels");
    expect(hrefs.filter((h) => h.startsWith("/zh/mock"))).toEqual(["/zh/mock"]);
  });
});
