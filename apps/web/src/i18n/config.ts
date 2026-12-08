export const SUPPORTED_LOCALES = ["en", "hi", "kn"] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_STORAGE_KEY = "iiitdwd_locale";

/**
 * Class put on <html> by the pre-paint script (see `localeBootstrapScript`)
 * while a non-default locale is being applied. CSS hides the body during this
 * window so visitors never see a flash of English text.
 */
export const LOCALE_PENDING_CLASS = "locale-pending";

/** Safety net: reveal the page even if hydration never completes. */
export const LOCALE_PENDING_TIMEOUT_MS = 1500;

/** BCP 47 tags used for Intl date/number formatting. */
export const INTL_LOCALES: Record<Locale, string> = {
  en: "en-US",
  hi: "hi-IN",
  kn: "kn-IN",
};

export const LOCALE_LABELS: Record<
  Locale,
  { native: string; short: string; ariaLabel: string }
> = {
  en: {
    native: "English",
    short: "EN",
    ariaLabel: "Switch language to English",
  },
  hi: { native: "हिन्दी", short: "हिं", ariaLabel: "भाषा हिन्दी में बदलें" },
  kn: {
    native: "ಕನ್ನಡ",
    short: "ಕಂ",
    ariaLabel: "ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಿ",
  },
};

export function isSupportedLocale(value: unknown): value is Locale {
  return (
    typeof value === "string" &&
    (SUPPORTED_LOCALES as readonly string[]).includes(value)
  );
}

/**
 * Inline script that runs in <head> before first paint (the site is a static
 * export, so the server cannot know the visitor's language). It sets
 * <html lang> and, for non-default locales, hides the body until the
 * LanguageProvider has re-rendered in that language.
 *
 * Only this script ever adds the pending class, so visitors without
 * JavaScript are never hidden.
 */
export const localeBootstrapScript = `(function(){try{var l=window.localStorage.getItem(${JSON.stringify(
  LOCALE_STORAGE_KEY
)});var s=${JSON.stringify(SUPPORTED_LOCALES)};if(l&&l!==${JSON.stringify(
  DEFAULT_LOCALE
)}&&s.indexOf(l)!==-1){var d=document.documentElement;d.lang=l;d.classList.add(${JSON.stringify(
  LOCALE_PENDING_CLASS
)});window.setTimeout(function(){d.classList.remove(${JSON.stringify(
  LOCALE_PENDING_CLASS
)})},${LOCALE_PENDING_TIMEOUT_MS})}}catch(e){}})();`;
