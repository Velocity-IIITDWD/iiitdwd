"use client";

import { LOCALE_LABELS, SUPPORTED_LOCALES, type Locale } from "@/i18n/config";
import { useLanguage } from "@/i18n/language-provider";
import { trackEvent } from "@/lib/ga";
import { Globe } from "lucide-react";

interface LanguageSwitcherProps {
  variant?: "topbar" | "mobile";
}

export default function LanguageSwitcher({
  variant = "topbar",
}: LanguageSwitcherProps): JSX.Element {
  const { locale, setLocale, t } = useLanguage();

  const handleSelect = (next: Locale) => {
    if (next === locale) return;
    setLocale(next);
    trackEvent({
      action: "switch_language",
      category: "user_interaction",
      label: next,
    });
  };

  if (variant === "mobile") {
    return (
      <div
        className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5"
        role="group"
        aria-label={t("header.languageSelector", "Language selector")}
      >
        <span className="flex items-center gap-2 text-xs font-medium text-gray-600">
          <Globe className="h-4 w-4 text-primary" />
          <span>Language / भाषा / ಭಾಷೆ</span>
        </span>
        <div className="flex items-center gap-1">
          {SUPPORTED_LOCALES.map(code => {
            const active = locale === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => handleSelect(code)}
                aria-label={LOCALE_LABELS[code].ariaLabel}
                lang={code}
                aria-pressed={active}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-primary text-white shadow-xs"
                    : "text-gray-700 hover:bg-gray-200/80"
                }`}
              >
                {LOCALE_LABELS[code].short}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-0.5 rounded-md border border-slate-600/60 bg-slate-900/30 px-1 py-0.5 flex-shrink-0"
      role="group"
      aria-label={t("header.languageSelector", "Language selector")}
    >
      <Globe className="h-3 w-3 text-slate-300 mx-1 hidden sm:block" />
      {SUPPORTED_LOCALES.map(code => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => handleSelect(code)}
            aria-label={LOCALE_LABELS[code].ariaLabel}
            lang={code}
            aria-pressed={active}
            title={LOCALE_LABELS[code].native}
            className={`rounded px-1.5 py-0.5 text-[10px] sm:text-[11px] font-semibold leading-none transition-colors cursor-pointer ${
              active
                ? "bg-[#CCE70B] text-[#193654]"
                : "text-slate-300 hover:text-white hover:bg-white/10"
            }`}
          >
            {LOCALE_LABELS[code].short}
          </button>
        );
      })}
    </div>
  );
}
