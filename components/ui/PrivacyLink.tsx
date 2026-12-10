import Link from "next/link";

export const PRIVACY_PATH = "/data-privacy";

/**
 * Link to the Data Privacy page. In the survey it opens in a new tab so the
 * respondent doesn't leave the form.
 */
export function PrivacyLink({
  newTab = false,
  className = "font-medium text-terracotta-dark underline underline-offset-4 hover:no-underline",
  children = "Data Privacy policy",
}: {
  newTab?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <Link
      href={PRIVACY_PATH}
      className={className}
      {...(newTab ? { target: "_blank", rel: "noopener" } : {})}
    >
      {children}
      {newTab && <span className="sr-only"> (opens in a new tab)</span>}
    </Link>
  );
}
