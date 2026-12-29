"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { getMenuSections, topLevelNavigation } from "@/data/nav-groups";
import { trackEvent } from "@/lib/ga";
import { NavigationItem } from "@/types/navigation";
import { useKBar } from "kbar";
import { ChevronDown, Search } from "lucide-react";
import Link from "next/link";
import LanguageSwitcher from "./language-switcher";
import { useTranslations } from "@/i18n/language-provider";

const isStaticAssetHref = (href?: string): boolean =>
  Boolean(
    href &&
      (href.startsWith("/images/") ||
        href.startsWith("/docs/") ||
        /\.(pdf|jpe?g|png|webp|gif|svg|docx?|xlsx?)$/i.test(href) ||
        /^https?:\/\//i.test(href))
  );

const NODE_CLASS = [
  "py-3 px-2 font-medium",
  "py-2.5 pl-6 pr-2",
  "py-2.5 pl-10 pr-2",
  "py-2.5 pl-14 pr-2",
];

function MobileNavNode({
  item,
  depth,
  toggleMenu,
}: {
  item: NavigationItem;
  depth: number;
  toggleMenu: () => void;
}) {
  const { tEntry } = useTranslations();
  const label = tEntry("nav", item.title, item.title);
  const className = `flex w-full items-center justify-between rounded-md text-left text-primary hover:bg-secondary/50 ${NODE_CLASS[Math.min(depth, 3)]}`;
  const track = (name: string) =>
    trackEvent({ action: "click", category: "navigation", label: name });

  if (item.items?.length) {
    return (
      <Collapsible className="w-full">
        <CollapsibleTrigger
          className={`group ${className}`}
          onClick={() => track(`expand_menu_${item.title}`)}
        >
          {label}
          <ChevronDown className="h-4 w-4 shrink-0 text-gray-500 transition-transform group-data-[state=open]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent>
          {item.items.map(child => (
            <MobileNavNode
              key={child.title}
              item={child}
              depth={depth + 1}
              toggleMenu={toggleMenu}
            />
          ))}
        </CollapsibleContent>
      </Collapsible>
    );
  }

  const onClick = () => {
    toggleMenu();
    track(`link_${item.title}`);
  };

  return isStaticAssetHref(item.href) ? (
    <a
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={onClick}
    >
      {label}
    </a>
  ) : (
    <Link href={item.href} className={className} onClick={onClick}>
      {label}
    </Link>
  );
}

export default function MobileHeader({
  toggleMenu,
}: {
  toggleMenu: () => void;
}) {
  const { t } = useTranslations();
  const { query } = useKBar();

  return (
    <div className="py-2 flex flex-col justify-between gap-6 px-1 sm:px-2 w-full">
      <LanguageSwitcher variant="mobile" />
      <nav className="flex flex-col">
        {topLevelNavigation.map(item => {
          const sections = getMenuSections(item);
          const children = sections
            ? sections.map(section => ({
                title: section.sectionTitle,
                href: "#",
                items: section.items,
              }))
            : item.items;
          return (
            <div key={item.title} className="border-b border-gray-100">
              <MobileNavNode
                item={{ ...item, items: children }}
                depth={0}
                toggleMenu={toggleMenu}
              />
            </div>
          );
        })}
      </nav>

      <button
        className="w-full text-gray-700 hover:text-primary rounded-xl bg-gray-100 hover:bg-gray-200/80 px-4 py-3 flex items-center justify-between text-sm font-medium cursor-pointer transition-colors shadow-xs"
        onClick={() => {
          toggleMenu();
          query.toggle();
        }}
      >
        <div className="flex items-center">
          <Search size={16} className="mr-3 text-gray-500" />
          <span>
            {t("header.mobileSearchPrompt", "What are you looking for?")}
          </span>
        </div>
        <span className="text-[11px] font-mono bg-white px-2 py-0.5 rounded border border-gray-200 text-gray-400">
          Search
        </span>
      </button>

      <div className="pt-4 border-t border-gray-200">
        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-3">
          Quick Portals
        </p>
        <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
          <Link
            href="https://iiitdwd.samarth.edu.in/index.php/site/login"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              toggleMenu();
              trackEvent({
                action: "click",
                category: "mobile_navigation" as any,
                label: "link_samarth_portal",
              });
            }}
            className="p-2.5 rounded-lg bg-gray-50 hover:bg-[#CCE70B]/20 text-primary border border-gray-100 flex items-center justify-between"
          >
            <span>{t("header.samarthPortal", "Samarth Portal")}</span>
            <span className="text-[10px] text-gray-400">↗</span>
          </Link>
          <Link
            href="https://aims.iiitdwd.ac.in/aims/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              toggleMenu();
              trackEvent({
                action: "click",
                category: "mobile_navigation" as any,
                label: "link_aims",
              });
            }}
            className="p-2.5 rounded-lg bg-gray-50 hover:bg-[#CCE70B]/20 text-primary border border-gray-100 flex items-center justify-between"
          >
            <span>AIMS</span>
            <span className="text-[10px] text-gray-400">↗</span>
          </Link>
          <Link
            href="/RTI"
            onClick={() => {
              toggleMenu();
              trackEvent({
                action: "click",
                category: "mobile_navigation" as any,
                label: "link_rti",
              });
            }}
            className="p-2.5 rounded-lg bg-gray-50 hover:bg-[#CCE70B]/20 text-primary border border-gray-100 flex items-center justify-between"
          >
            <span>RTI</span>
          </Link>
          <Link
            href="/academics/nirf"
            onClick={() => {
              toggleMenu();
              trackEvent({
                action: "click",
                category: "mobile_navigation" as any,
                label: "link_nirf",
              });
            }}
            className="p-2.5 rounded-lg bg-gray-50 hover:bg-[#CCE70B]/20 text-primary border border-gray-100 flex items-center justify-between"
          >
            <span>NIRF</span>
          </Link>
          <Link
            href="https://onlinesbi.sbi.bank.in/sbicollect/icollecthome.htm?corpID=6862046"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              toggleMenu();
              trackEvent({
                action: "click",
                category: "mobile_navigation" as any,
                label: "link_fee_portal",
              });
            }}
            className="col-span-2 p-2.5 rounded-lg bg-gray-50 hover:bg-[#CCE70B]/20 text-primary border border-gray-100 flex items-center justify-between"
          >
            <span>{t("header.studentsFeePortal", "Students Fee Portal")}</span>
            <span className="text-[10px] text-gray-400">↗</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
