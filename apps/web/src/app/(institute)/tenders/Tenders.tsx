"use client";

import {
  Tabs as TabData,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, toDateString, toDateTimeString } from "@/lib/utils";
import { Download } from "lucide-react";
import Link from "next/link";

import { useState } from "react";
import SortSearch from "./SortSearch";
import { useTranslations } from "@/i18n/language-provider";
import { INTL_LOCALES } from "@/i18n/config";

type TendersProps = {
  active: Tender[];
  archive: Tender[];
};

type TabData = {
  name: string;
  data: Tender[];
};

type TabsContentContentProps = {
  tabsData: TabData[];
};

// idk a better name sorry
function TabsContentContent({ tabsData: tabsData }: TabsContentContentProps) {
  const { t, locale } = useTranslations("tenders");
  // English keeps the established en-GB format (e.g. "05 Mar 2026").
  const dateLocale = locale === "en" ? undefined : INTL_LOCALES[locale];
  return (
    <>
      {tabsData.map(({ name, data }) => (
        <TabsContent value={name} key={name}>
          <Table>
            <TableHeader className="bg-main">
              <TableRow>
                <TableHead className="text-white">
                  {t("colNo", "No.")}
                </TableHead>
                <TableHead className="text-white">
                  {t("colDetails", "Details")}
                </TableHead>
                <TableHead className="text-center text-white">
                  {t("colDownload", "Download")}
                </TableHead>
                <TableHead className="text-white">
                  {t("colPublishDate", "Publish Date")}
                </TableHead>
                <TableHead className="text-white">
                  {t("colDeadline", "Submission Deadline")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((tender, index) => (
                <TableRow key={index} className="bg-white even:bg-gray-100">
                  <TableCell>{index + 1}.</TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-2">
                      <span className="text-main text-title-3">
                        {tender.title}
                      </span>
                      <div className="flex gap-x-3 gap-y-2 text-body font-normal flex-wrap">
                        {tender.documents?.map((doc, index) => (
                          <span className="inline-block underline" key={index}>
                            <Link href={doc.link} target="_blank">
                              {doc.title}
                            </Link>
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-3 text-headline font-normal">
                        {tender.corrections?.map((correction, index) => (
                          <span
                            className={cn(
                              "inline-block",
                              correction.title.toLowerCase().includes("cancel")
                                ? "text-red-500"
                                : "text-green-500"
                            )}
                            key={index}
                          >
                            {correction.link ? (
                              <Link
                                className="underline"
                                href={correction.link}
                                target="_blank"
                              >
                                {correction.title}
                              </Link>
                            ) : (
                              correction.title
                            )}
                            {correction.isNew && (
                              <span className="text-callout ml-2  px-2 py-1 bg-red-300/50 rounded text-red-500 animate-blink ">
                                New
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    {tender.link && (
                      <span className="inline-block">
                        <Link
                          href={`https://iiitdwd.ac.in${tender.link}`}
                          target="_blank"
                        >
                          <Download className="text-dwd-secondary1" />
                        </Link>
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-body font-normal">
                    {toDateString(tender.publishDate as number, dateLocale)}
                  </TableCell>
                  <TableCell
                    className={cn(
                      name === "archive" && "text-gray-400",
                      tender.cancelled && "line-through",
                      "text-body font-normal"
                    )}
                  >
                    {toDateTimeString(
                      tender.submissionDeadline as number,
                      dateLocale
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {!data.length && (
            <div className="flex justify-center p-16 text-dwd-secondary1">
              No results
            </div>
          )}
        </TabsContent>
      ))}
    </>
  );
}

export default function Tenders({ active, archive }: TendersProps) {
  const { t } = useTranslations("tenders");
  const [selectedTab, setSelectedTab] = useState("active");
  const [activeData, setActiveData] = useState(active);
  const [archiveData, setArchiveData] = useState(archive);

  const tabsData = [
    {
      name: "active",
      data: activeData,
    },
    {
      name: "archive",
      data: archiveData,
    },
  ];

  return (
    <section className="flex flex-col w-[87.5vw] max-w-[1680px] mx-auto">
      <div className="flex w-full my-4">
        <TabData
          onValueChange={value => setSelectedTab(value)}
          defaultValue={selectedTab}
          className="w-full"
        >
          <div className="flex md:flex-row sm:justify-between w-full flex-col-reverse gap-2">
            <TabsList className="flex">
              <TabsTrigger className="px-8" value="active">
                {t("active", "ACTIVE")}
              </TabsTrigger>
              <TabsTrigger className="px-8" value="archive">
                {t("archive", "ARCHIVE")}
              </TabsTrigger>
            </TabsList>
            <SortSearch
              selectedTab={selectedTab}
              active={active}
              activeData={activeData}
              setActiveData={setActiveData}
              archive={archive}
              archiveData={archiveData}
              setArchiveData={setArchiveData}
            />
          </div>
          <TabsContentContent tabsData={tabsData} />
        </TabData>
      </div>
    </section>
  );
}
