/**
 * How the flat navigation data is grouped into menus. The desktop and mobile
 * headers both read this, so they always show the same structure.
 */
import navigationData from "@/data/navigation";
import { NavigationItem } from "@/types/navigation";

export interface NavigationSection {
  sectionTitle: string;
  items: NavigationItem[];
}

/** Menu title to the sections it shows: [heading, source entry]. */
const GROUPS: Record<string, [heading: string, source: string][]> = {
  Institute: [
    ["About", "Institute"],
    ["Administration", "Administration"],
    ["Public Disclosures", "Public disclosures"],
  ],
  Academics: [
    ["Academics", "Academics"],
    ["Admissions", "Admissions"],
  ],
  "Student life": [
    ["Student life", "Student life"],
    ["Career Guidance Cell", "Career Guidance Cell"],
  ],
  "Careers & Tenders": [
    ["For Faculty", "Faculty Careers"],
    ["For Staff", "Staff Careers"],
    ["For PHD, Mtech, Project Staff, Research Asst.", "PHD/123 Careers"],
    ["Tenders", "Careers & Tenders"],
  ],
};

/** Entries shown inside another menu (or, for Staff, under Administration). */
const NESTED = new Set([
  "Administration",
  "Admissions",
  "Career Guidance Cell",
  "Staff",
  "Public disclosures",
  "Faculty Careers",
  "Staff Careers",
  "PHD/123 Careers",
]);

export const topLevelNavigation = navigationData.filter(
  item => !NESTED.has(item.title)
);

export function getMenuSections(
  item: NavigationItem
): NavigationSection[] | null {
  return (
    GROUPS[item.title]?.map(([sectionTitle, source]) => ({
      sectionTitle,
      items: navigationData.find(entry => entry.title === source)?.items ?? [],
    })) ?? null
  );
}
