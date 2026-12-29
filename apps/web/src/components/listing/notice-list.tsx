"use client";

/**
 * Shared layout for tender and career listings. Rows wrap instead of using a
 * table, so long titles never force the visitor to scroll sideways.
 */
import { Download, FileText, Search, X } from "lucide-react";
import { useTranslations } from "@/i18n/language-provider";
import { cn } from "@/lib/utils";

export function ListSection({ children }: { children: React.ReactNode }) {
  return (
    <section className="mx-auto mb-12 mt-6 flex w-[92vw] max-w-[1680px] flex-col gap-4 md:w-[87.5vw]">
      {children}
    </section>
  );
}

export function SearchBox({
  value,
  onChange,
  placeholder,
}: {
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const { t } = useTranslations("listing");
  const label = placeholder ?? t("search", "Search by title or document");
  return (
    <div className="flex h-11 min-w-0 shrink-0 items-center gap-2 rounded-lg sm:flex-1 border border-gray-300 bg-white px-3 focus-within:border-main">
      <Search size={16} className="shrink-0 text-gray-500" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={event => onChange(event.target.value)}
        placeholder={label}
        aria-label={label}
        className="min-w-0 flex-1 bg-transparent text-base text-main outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={t("clear", "Clear search")}
          className="shrink-0 rounded p-1 text-gray-500 hover:text-main"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export const selectClassName =
  "h-11 min-w-0 rounded-lg border border-gray-300 bg-white px-3 text-sm text-main focus:border-main focus:outline-none";

export function NoticeList({
  isEmpty,
  children,
}: {
  isEmpty: boolean;
  children: React.ReactNode;
}) {
  const { t } = useTranslations("listing");
  if (isEmpty)
    return (
      <p className="rounded-xl border border-gray-200 bg-white p-12 text-center text-gray-600">
        {t("noResults", "No results found.")}
      </p>
    );
  return (
    <ol className="divide-y divide-gray-200 overflow-hidden rounded-xl border border-gray-200 bg-white">
      {children}
    </ol>
  );
}

export function NoticeRow({
  number,
  title,
  meta,
  action,
  children,
}: {
  number: number;
  title: string;
  meta?: React.ReactNode;
  action?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <li className="grid gap-3 px-4 py-5 md:grid-cols-[2.5rem_minmax(0,1fr)_auto] md:gap-5 md:px-6">
      <span className="hidden pt-0.5 text-sm tabular-nums text-gray-500 md:block">
        {number}
      </span>
      <div className="flex min-w-0 flex-col gap-2 [overflow-wrap:anywhere]">
        <h2 className="text-base font-semibold leading-snug text-main md:text-[17px]">
          {title}
        </h2>
        {meta && (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-gray-600">
            {meta}
          </div>
        )}
        {children}
      </div>
      {action && <div className="md:self-center">{action}</div>}
    </li>
  );
}

export function FileChips({ children }: { children: React.ReactNode }) {
  return <ul className="flex flex-wrap gap-2">{children}</ul>;
}

export function FileChip({
  href,
  label,
  tone = "default",
  isNew,
}: {
  href?: string;
  label: string;
  tone?: "default" | "danger" | "update";
  isNew?: boolean;
}) {
  const { t } = useTranslations("listing");
  const className = cn(
    "inline-flex max-w-full items-start gap-2 rounded-md border px-3 py-1.5 text-sm",
    tone === "default" && "border-gray-200 text-main",
    tone === "update" && "border-blue-200 bg-blue-50 text-blue-900",
    tone === "danger" && "border-red-200 bg-red-50 text-red-700",
    href && "hover:border-main hover:underline"
  );
  const content = (
    <>
      <FileText size={15} className="mt-0.5 shrink-0" aria-hidden />
      <span className="min-w-0">{label}</span>
      {isNew && (
        <span className="shrink-0 rounded bg-red-600 px-1.5 text-xs font-semibold text-white">
          {t("new", "New")}
        </span>
      )}
    </>
  );
  return (
    <li className="min-w-0 max-w-full">
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {content}
        </a>
      ) : (
        <span className={className}>{content}</span>
      )}
    </li>
  );
}

export function ActionLink({
  href,
  label,
  download,
}: {
  href: string;
  label: string;
  download?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-main px-5 text-sm font-semibold text-white transition-colors hover:bg-main/90 md:w-auto md:min-w-36"
    >
      {download && <Download size={16} aria-hidden />}
      {label}
    </a>
  );
}

export function ShowMore({
  remaining,
  onClick,
}: {
  remaining: number;
  onClick: () => void;
}) {
  const { t } = useTranslations("listing");
  if (remaining <= 0) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-11 self-center rounded-lg border border-main bg-white px-6 text-sm font-semibold text-main hover:bg-main hover:text-white"
    >
      {t("showMore", "Show more ({count} left)", { count: remaining })}
    </button>
  );
}

export const PAGE_SIZE = 20;

/** Files under this path are served from the main site; keep full URLs as is. */
export const siteHref = (link: string): string =>
  /^https?:\/\//i.test(link) ? link : `https://iiitdwd.ac.in${link}`;
