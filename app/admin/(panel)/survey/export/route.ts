import { isAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { csvCell, formatDubai } from "@/lib/format";
import { ALL_QUESTIONS, RANT_FIELDS, formatAnswer, hasOtherOption, otherKey, type Answers } from "@/lib/survey";
import { answersOf, applySurveyFilters, parseSurveyFilters } from "@/lib/survey-queries";

export const dynamic = "force-dynamic";

/**
 * Each question's column, followed by a column for its "Other" text where it
 * has one, then the closing "Got something more to say?" section.
 */
const COLUMNS = [
  ...ALL_QUESTIONS.flatMap((q) => {
    const main = { header: `Q${q.n}. ${q.label}`, value: (a: Answers) => formatAnswer(a[q.id]) };
    if (!hasOtherOption(q)) return [main];
    const key = otherKey(q.id);
    return [main, { header: `Q${q.n}. Other (please specify)`, value: (a: Answers) => formatAnswer(a[key]) }];
  }),
  ...RANT_FIELDS.map((f) => ({ header: `Rant: ${f.label}`, value: (a: Answers) => formatAnswer(a[f.key]) })),
];

/**
 * One row per response, one column per question (plus one per "Other" text
 * field). Multi-select answers are joined with "; ". Honours the same filters
 * as the list page.
 */
export async function GET(request: Request) {
  if (!(await isAdmin())) {
    return new Response("Unauthorized", { status: 401 });
  }

  const params = Object.fromEntries(new URL(request.url).searchParams);
  const filters = parseSurveyFilters(params);

  const all = await db.surveyResponse.findMany({ orderBy: { createdAt: "desc" } });
  const rows = applySurveyFilters(all, filters);

  const header = [
    "Response ID",
    "Received (Dubai time)",
    "Source",
    ...COLUMNS.map((c) => c.header),
  ];

  const lines = [header.map(csvCell).join(",")];
  for (const r of rows) {
    const a = answersOf(r);
    lines.push(
      [r.id, formatDubai(r.createdAt), r.source, ...COLUMNS.map((c) => c.value(a))]
        .map(csvCell)
        .join(","),
    );
  }

  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(`﻿${lines.join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="darshe-survey-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
