"use client";

import { Button } from "@/components/ui/button";
import { useTranslations } from "@/i18n/language-provider";
import { FileText, Mail } from "lucide-react";

const openLink = (url: string) => {
  window.open(url, "_blank");
};

const Page = () => {
  const { t } = useTranslations("icc");
  return (
    <>
      <div className="cont flex flex-col items-center min-h-[90vh]">
        <div className="head my-5 font-bold text-center text-2xl md:text-3xl lg:text-5xl">
          {t("title", "Internal Complaints Committee")}
        </div>
        <Button
          onClick={() => {
            openLink(
              "/docs/sexual-harrassment-of-women-act-and-rules-2013.pdf"
            );
          }}
          className=" h-auto text-white text-[11px]  md:text-md lg:text-2xl w-fit my-5 bg-main hover:drop-shadow-xl    hover:scale-[1.05] transition"
        >
          {t("actButton", "Sexual harassment of women act and rules")}
          <FileText className="m-2" />
        </Button>
        <div className="2btns flex gap-2  lg:gap-16">
          <Button
            onClick={() => {
              openLink("/docs/ICC_Office_Order_2026.pdf");
            }}
            className=" h-auto text-white text-[11px]  md:text-md lg:text-2xl w-max my-5 bg-main hover:drop-shadow-xl    hover:scale-[1.05] transition"
          >
            {t("detailsButton", "Committee details")}{" "}
            <FileText className="m-2" />
          </Button>
          <Button
            onClick={() => {
              openLink("mailto:icc@iiitdwd.ac.in");
            }}
            className=" h-auto text-white text-[11px]  md:text-md lg:text-2xl w-max my-5 bg-main hover:drop-shadow-xl    hover:scale-[1.05] transition"
          >
            {" "}
            {t("contactButton", "Contact ICC")} <Mail className="my-2 mx-3" />
          </Button>
        </div>
      </div>
    </>
  );
};

export default Page;
