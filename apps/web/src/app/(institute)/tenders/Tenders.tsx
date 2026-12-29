"use client";

import { useMemo, useState } from "react";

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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { INTL_LOCALES } from "@/i18n/config";
import { useTranslations } from "@/i18n/language-provider";
import { cn, toDateString, toDateTimeString } from "@/lib/utils";

type TendersProps = {
  active: Tender[];
  archive: Tender[];
};

type SortKey = "publishDate" | "submissionDeadline" | "updatedAt" | "title";

/** Missing or unparseable dates arrive as NaN (or null after serialisation). */
const validDate = (value: string | number | null): number | null =>
  typeof value === "number" && Number.isFinite(value) ? value : null;

function matches(tender: Tender, query: string): boolean {
  return [
    tender.title,
    tender.link,
    ...(tender.documents ?? []).flatMap(doc => [doc?.title, doc?.link]),
    ...(tender.corrections ?? []).flatMap(cor => [cor?.title, cor?.link]),
  ].some(text => text?.toLowerCase().includes(query));
}

/** Newest (or A to Z) first; entries without the sort value always go last. */
function compare(a: Tender, b: Tender, key: SortKey, reversed: boolean) {
  const direction = reversed ? -1 : 1;
  if (key === "title")
    return direction * (a.title ?? "").localeCompare(b.title ?? "");
  const x = validDate(a[key]);
  const y = validDate(b[key]);
  if (x === null || y === null)
    return Number(x === null) - Number(y === null);
  return direction * (y - x);
}

export default function Tenders({ active, archive }: TendersProps) {
  const { t, locale } = useTranslations();
  // English keeps the established en-GB format (e.g. "05 Mar 2026").
  const dateLocale = locale === "en" ? undefined : INTL_LOCALES[locale];

  const [tab, setTab] = useState<"active" | "archive">("active");
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("publishDate");
  const [reversed, setReversed] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const results = useMemo(() => {
    const source = tab === "active" ? active : archive;
    const needle = query.trim().toLowerCase();
    return source
      .filter(tender => !needle || matches(tender, needle))
      .sort((a, b) => compare(a, b, sortKey, reversed));
  }, [tab, active, archive, query, sortKey, reversed]);

  return (
    <ListSection>
      <Tabs
        value={tab}
        onValueChange={value => {
          setTab(value as "active" | "archive");
          setLimit(PAGE_SIZE);
        }}
      >
        <TabsList className="h-11 border border-gray-200">
          <TabsTrigger className="px-6" value="active">
            {t("tenders.active", "ACTIVE")} ({active.length})
          </TabsTrigger>
          <TabsTrigger className="px-6" value="archive">
            {t("tenders.archive", "ARCHIVE")} ({archive.length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="flex flex-col gap-2 sm:flex-row">
        <SearchBox
          value={query}
          onChange={value => {
            setQuery(value);
            setLimit(PAGE_SIZE);
          }}
        />
        <div className="flex gap-2">
          <select
            value={sortKey}
            onChange={event => setSortKey(event.target.value as SortKey)}
            aria-label={t("listing.sortBy", "Sort by")}
            className={cn(selectClassName, "flex-1")}
          >
            <option value="publishDate">
              {t("listing.sortPublished", "Publish date")}
            </option>
            <option value="submissionDeadline">
              {t("listing.sortDeadline", "Deadline")}
            </option>
            <option value="updatedAt">
              {t("listing.sortUpdated", "Recently updated")}
            </option>
            <option value="title">{t("listing.sortTitle", "Title")}</option>
          </select>
          <button
            type="button"
            onClick={() => setReversed(value => !value)}
            aria-pressed={reversed}
            className={cn(selectClassName, "shrink-0")}
          >
            {t("listing.reverse", "Reverse order")}
          </button>
        </div>
      </div>

      <NoticeList isEmpty={!results.length}>
        {results.slice(0, limit).map((tender, index) => {
          const published = validDate(tender.publishDate);
          const deadline = validDate(tender.submissionDeadline);
          return (
            <NoticeRow
              key={`${tender.title}-${index}`}
              number={index + 1}
              title={tender.title}
              meta={
                <>
                  {published !== null && (
                    <span>
                      {t("tenders.colPublishDate", "Publish Date")}:{" "}
                      {toDateString(published, dateLocale)}
                    </span>
                  )}
                  <span className={cn(tender.cancelled && "line-through")}>
                    {t("tenders.colDeadline", "Submission Deadline")}:{" "}
                    <strong className="font-semibold text-gray-800">
                      {deadline !== null
                        ? toDateTimeString(deadline, dateLocale)
                        : t("listing.noDeadline", "See tender document")}
                    </strong>
                  </span>
                  {tender.cancelled && (
                    <span className="rounded bg-red-50 px-2 font-semibold text-red-700">
                      {t("listing.cancelled", "Cancelled")}
                    </span>
                  )}
                </>
              }
              action={
                tender.link && (
                  <ActionLink
                    download
                    href={siteHref(tender.link)}
                    label={t("tenders.colDownload", "Download")}
                  />
                )
              }
            >
              {(!!tender.documents?.length ||
                !!tender.corrections?.length) && (
                <FileChips>
                  {tender.documents?.map((doc, i) => (
                    <FileChip
                      key={`doc-${i}`}
                      href={doc.link}
                      label={doc.title}
                    />
                  ))}
                  {tender.corrections?.map((correction, i) => (
                    <FileChip
                      key={`cor-${i}`}
                      href={correction.link}
                      label={correction.title}
                      isNew={correction.isNew}
                      tone={
                        correction.title.toLowerCase().includes("cancel")
                          ? "danger"
                          : "update"
                      }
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
