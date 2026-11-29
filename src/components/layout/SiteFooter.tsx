import Link from "next/link";
import { getLegalDocs, legalHref } from "@/content/legal";
import { LogoMark } from "./Logo";

/** Chân trang: thương hiệu + liên kết tới các chính sách, điều khoản và nguồn dữ liệu. */
export function SiteFooter() {
  return (
    <footer className="mt-8 border-t border-line/70 bg-surface/60 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 pb-32 pt-8 md:flex-row md:items-start md:justify-between md:pb-10">
        <div className="flex items-center gap-2.5">
          <LogoMark className="size-8" />
          <span className="text-lg font-extrabold tracking-tight">EngQuiz</span>
        </div>
        <nav aria-label="Chính sách" className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted md:max-w-2xl md:justify-end">
          <Link href="/legal" className="font-semibold text-fg hover:text-primary">
            Chính sách & điều khoản
          </Link>
          {getLegalDocs().map((d) => (
            <Link key={d.slug} href={legalHref(d.slug)} className="hover:text-fg">
              {d.title}
            </Link>
          ))}
          <Link href="/credits" className="hover:text-fg">
            Nguồn dữ liệu
          </Link>
        </nav>
      </div>
    </footer>
  );
}
