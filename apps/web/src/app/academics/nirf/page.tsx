import { get } from "@/sanity/lib/client";
import { queryNirfReports } from "@/sanity/lib/queries";
import { QueryNirfReportsResult } from "@/sanity/types";
import NirfView from "./nirf-view";

export default async function Page() {
  const nirfReports = await get<QueryNirfReportsResult>(queryNirfReports);
  return <NirfView nirfReports={nirfReports} />;
}
