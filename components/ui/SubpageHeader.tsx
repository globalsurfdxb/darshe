import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

/** Simple header for pages outside the landing page (survey, data privacy). */
export function SubpageHeader() {
  return (
    <header className="border-b border-line bg-cream/95">
      <div className="container-page flex h-[72px] items-center justify-between">
        <Link href="/" aria-label="DarShe home">
          <Logo />
        </Link>
        <Link href="/" className="text-[0.95rem] font-medium text-body-muted hover:text-terracotta-dark">
          Back to site
        </Link>
      </div>
    </header>
  );
}
