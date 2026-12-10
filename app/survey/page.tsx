import type { Metadata } from "next";
import { SurveyForm } from "@/components/survey/SurveyForm";
import { PrivacyLink } from "@/components/ui/PrivacyLink";
import { SubpageHeader } from "@/components/ui/SubpageHeader";

export const metadata: Metadata = {
  title: "Women's Housing Survey | DarShe",
  description:
    "Help shape DarShe, a women-only co-living residence for working women in Dubai. Share how you live today and what you would want from a home.",
  // A link shared directly with respondents; not meant to be found through search.
  robots: { index: false, follow: false },
};

export default function SurveyPage() {
  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen">
      <SubpageHeader />

      <main className="mx-auto w-full max-w-[1100px] px-5 py-12 sm:px-8 sm:py-16">
        <div className="mb-10 text-center">
          <p className="eyebrow">Women&apos;s Housing Survey</p>
          <h1 className="text-4xl leading-tight sm:text-5xl">Help us shape DarShe.</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-body-muted">
            Tell us how you live today and what you would want from a women-only residence in Dubai.
          </p>
        </div>

        <SurveyForm />
      </main>

      <footer className="pb-12 text-center text-sm text-body-muted">
        <p>© {year} DarShe. Co-living for working women in Dubai.</p>
        <p className="mt-2">
          <PrivacyLink newTab className="font-medium text-body-muted underline underline-offset-4 hover:text-terracotta-dark">
            Data Privacy
          </PrivacyLink>
        </p>
      </footer>
    </div>
  );
}
