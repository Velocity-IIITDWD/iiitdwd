"use client";
import {
  ListSection,
  NoticeList,
  NoticeRow,
  SearchBox,
  selectClassName,
} from "@/components/listing/notice-list";
import { Badge } from "@/components/ui/badge";
import { mouData } from "@/data/mou";
import { useState } from "react";
import { useTranslations } from "@/i18n/language-provider";

export default function MoUPage() {
  const { t } = useTranslations("mou");
  const { t: tList } = useTranslations("listing");
  const [searchTerm, setSearchTerm] = useState("");
  const [yearFilter, setYearFilter] = useState<string>("");
  const [sortBy, setSortBy] = useState<"id" | "newest" | "name">("id");

  // Filter and sort data
  const filteredData = mouData.filter(mou => {
    const matchesSearch =
      mou.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mou.overview.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mou.partners.some(partner =>
        partner.toLowerCase().includes(searchTerm.toLowerCase())
      );

    // Fix: properly handle "all" option
    const matchesYear =
      yearFilter === "" ||
      yearFilter === "all" ||
      mou.year === parseInt(yearFilter);

    return matchesSearch && matchesYear;
  });

  const sortedData = [...filteredData].sort((a, b) => {
    if (sortBy === "newest") return b.year - a.year || a.id - b.id;
    if (sortBy === "name") return a.name.localeCompare(b.name);
    return a.id - b.id;
  });

  const uniqueYears = Array.from(new Set(mouData.map(mou => mou.year))).sort();

  return (
    <ListSection>
      <div>
        <h1 className="text-large-title font-bold text-main">
          {t("title", "IIIT Dharwad - Memorandum of Understanding")}
        </h1>
        <p className="mt-1 text-gray-600">
          {t(
            "subtitle",
            "Collaborative partnerships for academic and research excellence"
          )}
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <SearchBox
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder={t(
            "searchPlaceholder",
            "Search by name, partner or overview..."
          )}
        />
        <div className="flex gap-2">
          <select
            value={yearFilter}
            onChange={event => setYearFilter(event.target.value)}
            aria-label={t("filterYear", "Filter by year")}
            className={`${selectClassName} flex-1`}
          >
            <option value="">{t("allYears", "All Years")}</option>
            {uniqueYears.map(year => (
              <option key={year} value={String(year)}>
                {year}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={event => setSortBy(event.target.value as typeof sortBy)}
            aria-label={tList("sortBy", "Sort by")}
            className={`${selectClassName} flex-1`}
          >
            <option value="id">{t("colSlNo", "Sl. No")}</option>
            <option value="newest">{t("colYear", "Year")}</option>
            <option value="name">{t("colName", "Name of the MoU")}</option>
          </select>
        </div>
      </div>

      <NoticeList isEmpty={!sortedData.length}>
        {sortedData.map(mou => (
          <NoticeRow
            key={mou.id}
            number={mou.id}
            title={mou.name}
            meta={<span>{mou.year}</span>}
          >
            {mou.overview !== "Not provided" && (
              <p className="text-sm leading-relaxed text-gray-700">
                {mou.overview}
              </p>
            )}
            <div className="flex flex-wrap gap-1">
              {mou.partners.map(partner => (
                <Badge
                  key={partner}
                  variant="outline"
                  className="whitespace-normal border-blue-200 bg-blue-50 text-blue-800"
                >
                  {partner}
                </Badge>
              ))}
            </div>
          </NoticeRow>
        ))}
      </NoticeList>

      <p className="text-sm text-gray-500">Last updated: April 2025</p>
    </ListSection>
  );
}
