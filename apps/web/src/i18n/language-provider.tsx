"use client";

import React, {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_LOCALE,
  INTL_LOCALES,
  isSupportedLocale,
  LOCALE_PENDING_CLASS,
  LOCALE_STORAGE_KEY,
  type Locale,
} from "./config";
import enMessages from "@/messages/en.json";
import hiMessages from "@/messages/hi.json";
import knMessages from "@/messages/kn.json";

type MessageTree = {
  [key: string]: string | MessageTree;
};

// All three catalogues are bundled eagerly on purpose: hi + kn are ~18 KB
// gzipped together, and lazy-loading them would lengthen the window in which
// the page is hidden for non-English visitors.
const MESSAGES: Record<Locale, MessageTree> = {
  en: enMessages as MessageTree,
  hi: hiMessages as MessageTree,
  kn: knMessages as MessageTree,
};

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Next.js inlines NODE_ENV at build time; it is not a runtime env var.
// eslint-disable-next-line turbo/no-undeclared-env-vars
const isDev = process.env.NODE_ENV !== "production";
const warnedKeys = new Set<string>();

function warnMissing(kind: string, key: string): void {
  if (!isDev || warnedKeys.has(key)) return;
  warnedKeys.add(key);
  console.warn(`[i18n] Missing ${kind} "${key}" in en.json`);
}

function resolveKey(tree: MessageTree, path: string): string | undefined {
  let current: string | MessageTree | undefined = tree;
  for (const part of path.split(".")) {
    if (current == null || typeof current === "string") return undefined;
    current = current[part];
  }
  return typeof current === "string" ? current : undefined;
}

/**
 * Like resolveKey, but `entryKey` is used verbatim (it may contain dots,
 * e.g. "B.Tech"), so English labels can be used as keys.
 */
function resolveGroupEntry(
  tree: MessageTree,
  group: string,
  entryKey: string
): string | undefined {
  let current: string | MessageTree | undefined = tree;
  for (const part of group.split(".")) {
    if (!current || typeof current === "string") return undefined;
    current = current[part];
  }
  if (!current || typeof current === "string") return undefined;
  const val = current[entryKey];
  return typeof val === "string" ? val : undefined;
}

export type MessageValues = Record<string, string | number>;

/** Replaces "{name}" placeholders; unknown placeholders are left as-is. */
function interpolate(message: string, values?: MessageValues): string {
  if (!values) return message;
  return message.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in values ? String(values[name]) : whole
  );
}

// Typed with the global JSX namespace (not React.ReactNode): the monorepo
// resolves two @types/react copies, and ReactNode from one is not assignable
// to the other.
export type RichTags = Record<string, (chunk: string) => JSX.Element | string>;

const RICH_TAG = /<(\w+)>(.*?)<\/\1>/gs;

/**
 * Renders a message containing simple, non-nested tags such as
 * "Visit our <link>How to Reach</link> page." so translators can place the
 * tagged phrase wherever their grammar needs it. Unknown tags render as
 * plain text.
 */
export function renderRich(message: string, tags: RichTags): JSX.Element {
  const out: (JSX.Element | string)[] = [];
  let last = 0;
  let i = 0;
  for (const match of message.matchAll(RICH_TAG)) {
    const [whole, name = "", chunk = ""] = match;
    const start = match.index ?? 0;
    if (start > last) out.push(message.slice(last, start));
    const render = tags[name];
    out.push(
      <Fragment key={`rich-${i++}`}>{render ? render(chunk) : chunk}</Fragment>
    );
    last = start + whole.length;
  }
  if (last < message.length) out.push(message.slice(last));
  return <>{out}</>;
}

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, fallback?: string, values?: MessageValues) => string;
  tEntry: (group: string, entryKey: string, fallback?: string) => string;
  tRich: (
    key: string,
    tags: RichTags,
    fallback?: string,
    values?: MessageValues
  ) => JSX.Element;
  formatDate: (
    date: Date | string | number,
    options?: Intl.DateTimeFormatOptions
  ) => string;
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

function readStoredLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isSupportedLocale(saved)) return saved;
  } catch {
    // Storage can be unavailable (privacy mode, disabled cookies).
  }
  return DEFAULT_LOCALE;
}

export function LanguageProvider({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  // Always start with the default locale so the first client render matches
  // the statically exported HTML (avoids hydration mismatches). The stored
  // locale is applied in a layout effect, i.e. before the browser paints.
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const [ready, setReady] = useState(false);

  useIsomorphicLayoutEffect(() => {
    setLocaleState(readStoredLocale());
    setReady(true);
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.lang = locale;
    // The DOM now reflects `locale`; reveal the page if the pre-paint script
    // hid it.
    root.classList.remove(LOCALE_PENDING_CLASS);
  }, [locale, ready]);

  // Keep all open tabs in the same language.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== LOCALE_STORAGE_KEY) return;
      setLocaleState(
        isSupportedLocale(event.newValue) ? event.newValue : DEFAULT_LOCALE
      );
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setLocale = useCallback((nextLocale: Locale) => {
    if (!isSupportedLocale(nextLocale)) return;
    setLocaleState(nextLocale);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
    } catch {
      // Ignore storage access errors; the choice still applies to this page.
    }
  }, []);

  const t = useCallback(
    (key: string, fallback?: string, values?: MessageValues): string => {
      const message =
        resolveKey(MESSAGES[locale], key) ?? resolveKey(MESSAGES.en, key);
      if (message === undefined) warnMissing("key", key);
      return interpolate(message ?? fallback ?? key, values);
    },
    [locale]
  );

  const tEntry = useCallback(
    (group: string, entryKey: string, fallback?: string): string => {
      const localized = resolveGroupEntry(MESSAGES[locale], group, entryKey);
      if (localized !== undefined) return localized;
      const english = resolveGroupEntry(MESSAGES.en, group, entryKey);
      if (english !== undefined) return english;
      // Entries are optional: unknown labels fall back to the English text.
      return fallback ?? entryKey;
    },
    [locale]
  );

  const tRich = useCallback(
    (key: string, tags: RichTags, fallback?: string, values?: MessageValues) =>
      renderRich(t(key, fallback, values), tags),
    [t]
  );

  const formatDate = useCallback(
    (date: Date | string | number, options?: Intl.DateTimeFormatOptions) => {
      const d = date instanceof Date ? date : new Date(date);
      if (Number.isNaN(d.getTime())) return "";
      return new Intl.DateTimeFormat(INTL_LOCALES[locale], options).format(d);
    },
    [locale]
  );

  const formatNumber = useCallback(
    (value: number, options?: Intl.NumberFormatOptions) =>
      new Intl.NumberFormat(INTL_LOCALES[locale], options).format(value),
    [locale]
  );

  const value = useMemo(
    () => ({ locale, setLocale, t, tEntry, tRich, formatDate, formatNumber }),
    [locale, setLocale, t, tEntry, tRich, formatDate, formatNumber]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}

export function useTranslations(namespace?: string) {
  const ctx = useLanguage();
  const { t, tRich } = ctx;

  const translate = useCallback(
    (key: string, fallback?: string, values?: MessageValues) =>
      t(namespace ? `${namespace}.${key}` : key, fallback, values),
    [namespace, t]
  );

  const translateRich = useCallback(
    (key: string, tags: RichTags, fallback?: string, values?: MessageValues) =>
      tRich(namespace ? `${namespace}.${key}` : key, tags, fallback, values),
    [namespace, tRich]
  );

  return { ...ctx, t: translate, tRich: translateRich };
}
