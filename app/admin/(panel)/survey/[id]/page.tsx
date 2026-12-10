import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { formatDubai, whatsappUrl } from "@/lib/format";
import { RANT, RANT_FIELDS, SURVEY_SECTIONS, answerParts } from "@/lib/survey";
import { answersOf } from "@/lib/survey-queries";
import { deleteSurveyResponse } from "../actions";

export const dynamic = "force-dynamic";

export default async function SurveyResponsePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;

  const response = await db.surveyResponse.findUnique({ where: { id } });
  if (!response) notFound();

  const answers = answersOf(response);
  const wa = response.whatsapp ? whatsappUrl(response.whatsapp) : null;
  const rantPhone = answers[RANT.phone];
  const rantWa = typeof rantPhone === "string" && rantPhone ? whatsappUrl(rantPhone) : null;
  const rantUsed = RANT_FIELDS.some((f) => typeof answers[f.key] === "string" && answers[f.key] !== "");
  const link = "font-medium text-terracotta-dark underline underline-offset-4 hover:no-underline";

  return (
    <>
      <Link href="/admin/survey" className="text-sm font-medium text-body-muted hover:text-terracotta-dark">
        ← All responses
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl">Survey response</h1>
          <p className="mt-2 text-body-muted">
            Received {formatDubai(response.createdAt)} (Dubai time)
            {response.source ? ` · source: ${response.source}` : ""}
          </p>
        </div>
        <DeleteButton
          action={deleteSurveyResponse.bind(null, response.id)}
          itemLabel="this survey response"
          redirectTo="/admin/survey"
        />
      </div>

      <div className="mt-8 space-y-6">
        {SURVEY_SECTIONS.map((section) => (
          <section key={section.id} className="rounded-2xl border border-line bg-card px-6 py-2">
            <h2 className="border-b border-line py-4 text-2xl">{section.title}</h2>
            <dl>
              {section.kind === "rant" &&
                RANT_FIELDS.map((f) => {
                  const value = typeof answers[f.key] === "string" ? (answers[f.key] as string) : "";
                  return (
                    <div key={f.key} className="grid gap-1 border-b border-line py-4 last:border-0 sm:grid-cols-[1fr_1fr] sm:gap-8">
                      <dt className="text-sm text-body-muted">{f.label}</dt>
                      <dd className="text-ink">
                        {!rantUsed ? (
                          <span className="text-body-muted">Not answered</span>
                        ) : f.key === RANT.text ? (
                          value ? (
                            <p className="whitespace-pre-wrap break-words">{value}</p>
                          ) : (
                            <span className="text-body-muted">No comment</span>
                          )
                        ) : f.key === RANT.call ? (
                          value === "Yes" ? (
                            <span className="inline-flex rounded-full bg-terracotta px-3 py-0.5 text-sm font-semibold text-card">
                              Yes, wants a call
                            </span>
                          ) : (
                            "No"
                          )
                        ) : f.key === RANT.phone && value ? (
                          <>
                            <span className="mr-3">{value}</span>
                            {rantWa && (
                              <a href={rantWa} target="_blank" rel="noopener noreferrer" className={link}>
                                Open in WhatsApp
                              </a>
                            )}
                          </>
                        ) : (
                          value || <span className="text-body-muted">Not answered</span>
                        )}
                      </dd>
                    </div>
                  );
                })}
              {section.questions.map((q) => {
                const value = answers[q.id];
                const parts = answerParts(answers, q.id);
                const text = parts.join("; ");
                return (
                  <div key={q.id} className="grid gap-1 border-b border-line py-4 last:border-0 sm:grid-cols-[1fr_1fr] sm:gap-8">
                    <dt className="text-sm text-body-muted">
                      <span className="mr-1.5 font-medium text-terracotta-dark">{q.n}.</span>
                      {q.label}
                    </dt>
                    <dd className="text-ink">
                      {!text ? (
                        <span className="text-body-muted">Not answered</span>
                      ) : q.id === "q32" ? (
                        <a href={`mailto:${text}`} className={link}>
                          {text}
                        </a>
                      ) : q.id === "q33" && wa ? (
                        <>
                          <span className="mr-3">{text}</span>
                          <a href={wa} target="_blank" rel="noopener noreferrer" className={link}>
                            Open in WhatsApp
                          </a>
                        </>
                      ) : Array.isArray(value) ? (
                        <ul className="list-disc space-y-0.5 pl-5">
                          {parts.map((v) => (
                            <li key={v}>{v}</li>
                          ))}
                        </ul>
                      ) : (
                        text
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>
        ))}
      </div>
    </>
  );
}
