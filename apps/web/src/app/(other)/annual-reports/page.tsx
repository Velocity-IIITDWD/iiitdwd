import React from "react";
import { Metadata } from "next";
import { client } from "@/sanity/lib/client";
import AnnualReportsView, { type AnnualReport } from "./annual-reports-view";

export const metadata: Metadata = {
  title: "Annual Reports | IIIT Dharwad",
  description:
    "View and download the Annual Reports of Indian Institute of Information Technology, Dharwad.",
};

export const revalidate = 3600;

export default async function AnnualReportsPage() {
  const query = `*[_type == "annualReport"] | order(displayText desc) {
    _id,
    displayText,
    issueUrl,
    previewImg
  }`;

  const annualReports = await client.fetch<AnnualReport[]>(query);

  return <AnnualReportsView annualReports={annualReports} />;
}
