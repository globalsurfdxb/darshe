import type { Metadata } from "next";
import { Footer } from "@/components/landing/Footer";
import { SubpageHeader } from "@/components/ui/SubpageHeader";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Data Privacy | DarShe",
  description:
    "How DarShe collects, uses and protects the personal information you share through our website and survey.",
  alternates: { canonical: "/data-privacy" },
};

// Re-render daily so the footer year never goes stale.
export const revalidate = 86400;

/** Wording from "DarShe - Data Privacy Content.docx". */
const SECTIONS: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: "information-we-collect",
    title: "Information we collect",
    body: (
      <p>
        We collect information you provide through our survey, including contact details, accommodation
        preferences, survey responses, comments and feedback.
      </p>
    ),
  },
  {
    id: "purpose-of-collection",
    title: "Purpose of collection",
    body: (
      <p>
        Your information will be used only for research purposes: to understand the accommodation needs of
        women living or working in Dubai, evaluate potential living solutions and develop safe, affordable
        women-only accommodation concepts. With your consent, we may contact you for research-related
        discussions. We will not use your information for unrelated advertising or promotional purposes.
      </p>
    ),
  },
  {
    id: "confidentiality-and-sharing",
    title: "Confidentiality and sharing",
    body: (
      <p>
        Your responses will be treated as confidential. We will not sell, rent or share your personal
        information with third parties for their own purposes.
      </p>
    ),
  },
  {
    id: "security-and-retention",
    title: "Security and retention",
    body: (
      <p>
        We will apply appropriate technical and organisational measures to protect personal information
        against unauthorised access, disclosure, alteration or misuse. We will retain information only as
        long as necessary for the stated research purposes or applicable legal obligations.
      </p>
    ),
  },
  {
    id: "your-rights-and-consent",
    title: "Your rights and consent",
    body: (
      <p>
        Subject to applicable law, you may request access to, correction or deletion of your personal
        information, restriction of processing, or withdrawal of your consent. You may also raise a complaint
        with the relevant data protection authority. Withdrawal does not affect the lawfulness of processing
        before withdrawal.
      </p>
    ),
  },
  {
    id: "contact-us",
    title: "Contact us",
    body: (
      <p>
        For privacy enquiries or to exercise your rights, contact {siteConfig.legalName} at{" "}
        <a
          href={`mailto:${siteConfig.privacyEmail}`}
          className="font-medium text-terracotta-dark underline underline-offset-4 hover:no-underline"
        >
          {siteConfig.privacyEmail}
        </a>
        .
      </p>
    ),
  },
];

export default function DataPrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SubpageHeader />

      <main className="mx-auto w-full max-w-[860px] flex-1 px-5 py-12 sm:px-8 sm:py-16">
        <article className="rounded-3xl border border-line bg-card p-6 sm:p-10 lg:p-12">
          <header>
            <p className="eyebrow">DarShe | Website data privacy policy</p>
            <h1 className="text-4xl leading-tight sm:text-5xl">Data Privacy</h1>
            <p className="mt-5 text-lg leading-relaxed text-body-muted">
              Your privacy matters to us. At DarShe, we are committed to protecting your personal information
              and respecting your privacy.
            </p>
          </header>

          <nav aria-label="On this page" className="mt-8 rounded-2xl bg-cream/70 p-5">
            <ol className="grid gap-x-8 gap-y-2 text-[0.95rem] sm:grid-cols-2">
              {SECTIONS.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-body-muted underline-offset-4 hover:text-terracotta-dark hover:underline">
                    {i + 1}. {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="mt-4">
            {SECTIONS.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-8 border-t border-line pt-8 mt-8 first:border-t-0">
                <h2 id={`${s.id}-title`} className="text-2xl sm:text-[1.75rem]">
                  <span className="mr-2 text-terracotta-dark">{i + 1}.</span>
                  {s.title}
                </h2>
                <div className="mt-3 leading-relaxed text-ink">{s.body}</div>
              </section>
            ))}
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
