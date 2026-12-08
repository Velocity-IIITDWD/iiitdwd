"use client";

import { useTranslations } from "@/i18n/language-provider";

export default function FaqHeading(): JSX.Element {
  const { t } = useTranslations("faq");
  return (
    <h1 className="text-dwd-primary text-3xl text-bold text-center font-roboto">
      {t("title", "Frequently Asked Questions")}
    </h1>
  );
}
