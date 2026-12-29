"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import {
  ActionLink,
  FileChip,
  FileChips,
  ListSection,
  NoticeList,
  NoticeRow,
  PAGE_SIZE,
  SearchBox,
  selectClassName,
  ShowMore,
  siteHref,
} from "@/components/listing/notice-list";
import { INTL_LOCALES } from "@/i18n/config";
import { useTranslations } from "@/i18n/language-provider";
import { toDateString, toDateTimeString } from "@/lib/utils";

export type Jobs = {
  title: string;
  category: string;
  details: string;
  publishDate: string;
  lastDate: string;
  generalInstructions: string;
  application: string;
  extraInfo: {
    _key: string;
    link: string;
    text: string;
  }[];
};

const parseDate = (value?: string | null): number | null => {
  const time = value ? Date.parse(value) : NaN;
  return Number.isNaN(time) ? null : time;
};

export default function CareersPage({
  Fulldata,
  categories = [],
}: {
  Fulldata: Jobs[];
  categories?: { value: string; title: string }[];
}): JSX.Element {
  const { t, locale } = useTranslations();
  const dateLocale = locale === "en" ? undefined : INTL_LOCALES[locale];
  // /careers is not in the menu, so it has no banner to carry a title.
  const needsTitle = /^\/careers\/?$/.test(usePathname());
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  // Set after mount: the page is built ahead of time, so "expired" must be
  // judged by the visitor's clock, not the build's.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);

  // Farthest deadline first; jobs without one are ordered by publish date.
  const sorted = useMemo(() => {
    const key = (job: Jobs) =>
      parseDate(job.lastDate) ?? parseDate(job.publishDate) ?? 0;
    return [...Fulldata].sort((a, b) => key(b) - key(a));
  }, [Fulldata]);

  const options = useMemo(() => {
    const labels = new Map<string, string>();
    for (const item of categories) labels.set(item.value, item.title);
    for (const job of Fulldata)
      if (job.category && !labels.has(job.category))
        labels.set(job.category, job.category);
    labels.delete("others");
    return [...labels];
  }, [categories, Fulldata]);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return sorted.filter(
      job =>
        (category === "all" || job.category === category) &&
        (!needle ||
          [
            job.title,
            job.details,
            ...(job.extraInfo ?? []).map(item => item.text),
          ].some(text => text?.toLowerCase().includes(needle)))
    );
  }, [sorted, category, query]);

  return (
    <ListSection>
      {needsTitle && (
        <h1 className="text-large-title text-main">
          {t("careers.title", "Careers")}
        </h1>
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        <SearchBox
          value={query}
          onChange={value => {
            setQuery(value);
            setLimit(PAGE_SIZE);
          }}
        />
        {options.length > 1 && (
          <select
            value={category}
            onChange={event => {
              setCategory(event.target.value);
              setLimit(PAGE_SIZE);
            }}
            aria-label={t("careers.filterCategory", "Filter by category")}
            className={selectClassName}
          >
            <option value="all">{t("careers.all", "All")}</option>
            {options.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        )}
      </div>

      <NoticeList isEmpty={!results.length}>
        {results.slice(0, limit).map((job, index) => {
          const published = parseDate(job.publishDate);
          const deadline = parseDate(job.lastDate);
          const closed =
            job.application === "#" ||
            (now !== null && deadline !== null && deadline < now);
          return (
            <NoticeRow
              key={`${job.title}-${index}`}
              number={index + 1}
              title={job.title}
              meta={
                (published !== null || deadline !== null || closed) && (
                  <>
                    {published !== null && (
                      <span>
                        {t("listing.published", "Published")}:{" "}
                        {toDateString(published, dateLocale)}
                      </span>
                    )}
                    {deadline !== null && (
                      <span>
                        {t("listing.sortDeadline", "Deadline")}:{" "}
                        <strong className="font-semibold text-gray-800">
                          {toDateTimeString(deadline, dateLocale)}
                        </strong>
                      </span>
                    )}
                    {closed && (
                      <span className="rounded bg-gray-100 px-2 font-semibold text-gray-700">
                        {t("listing.closed", "Closed")}
                      </span>
                    )}
                  </>
                )
              }
              action={
                job.application &&
                !closed && (
                  <ActionLink
                    href={job.application}
                    label={t("listing.apply", "Apply")}
                  />
                )
              }
            >
              {job.details && (
                <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">
                  {job.details}
                </p>
              )}
              {(!!job.generalInstructions || !!job.extraInfo?.length) && (
                <FileChips>
                  {job.generalInstructions && (
                    <FileChip
                      href={siteHref(job.generalInstructions)}
                      label={t("listing.instructions", "Instructions")}
                    />
                  )}
                  {job.extraInfo?.map(item => (
                    <FileChip
                      key={item._key}
                      href={siteHref(item.link)}
                      label={item.text}
                    />
                  ))}
                </FileChips>
              )}
            </NoticeRow>
          );
        })}
      </NoticeList>

      <ShowMore
        remaining={results.length - limit}
        onClick={() => setLimit(value => value + PAGE_SIZE)}
      />
    </ListSection>
  );
}
