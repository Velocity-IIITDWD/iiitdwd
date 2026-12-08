"use client";

import { useLanguage, type MessageValues } from "@/i18n/language-provider";

/**
 * Renders a translated message. Use it where hooks are unavailable, such as
 * server components that fetch data at build time:
 *
 *   <T k="homeSections.about.title" />
 *   <T k="homeSections.alumni.batch" values={{ year: 2024 }} />
 */
export default function T({
  k,
  values,
}: {
  k: string;
  values?: MessageValues;
}): JSX.Element {
  const { t } = useLanguage();
  return <>{t(k, undefined, values)}</>;
}
