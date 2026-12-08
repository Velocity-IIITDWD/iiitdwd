"use client";

import { useLanguage } from "@/i18n/language-provider";

/**
 * Formats a date in the visitor's selected language. Usable from server
 * components, which cannot read the client-side language choice themselves.
 * Renders nothing for missing or invalid dates.
 */
export default function LocalizedDate({
  date,
  options = { day: "numeric", month: "short", year: "numeric" },
}: {
  date: Date | string | number | null | undefined;
  options?: Intl.DateTimeFormatOptions;
}): JSX.Element | null {
  const { formatDate } = useLanguage();
  if (date == null || date === "") return null;
  const text = formatDate(date, options);
  return text ? <>{text}</> : null;
}
