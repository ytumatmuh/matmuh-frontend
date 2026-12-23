import { DEFAULT_LOCALE } from "@/i18n";
import { stripLocale } from "@/i18n/useLocaleNav";

// A publish marks cached reads stale, and the next request still gets the old
// version while the new one is fetched. The panel makes that request itself.
// The reads are shared between pages, so these cover the other ones too: the
// English list reads what the English home and record pages read, and only
// announcements and news are read per language.
const PAGES = {
  announcements: (slug) => ["/duyurular", `/duyurular/${slug}`, "/", "/en/duyurular"],
  news: (slug) => ["/haberler", `/haberler/${slug}`, "/", "/en/haberler"],
  staff: (slug) => ["/personel", `/personel/${slug}`],
  lectures: (slug) => ["/egitim/mufredat", `/egitim/mufredat/${slug}`, "/egitim/ders-programi"],
  "elective-groups": () => ["/egitim/mufredat"],
  "lecture-offerings": () => ["/egitim/ders-programi"],
  "academic-terms": () => ["/egitim/ders-programi"],
};

const here = () => window.location.pathname + window.location.search;

export const recordPages = (key, slug) => [here(), ...(PAGES[key]?.(encodeURIComponent(slug)) ?? [])];

// One read holds all blocks of a language, so one page of it is enough.
export function blockPages(locale) {
  const path = stripLocale(window.location.pathname);
  return [!locale || locale === DEFAULT_LOCALE ? path : `/${locale}${path === "/" ? "" : path}`];
}

// Never awaited by a save, and never throws at it.
export async function warmPages(paths) {
  await Promise.allSettled(
    [...new Set(paths)].map(async (path) => {
      const response = await fetch(path, { credentials: "omit", cache: "no-store" });
      await response.text();
    }),
  );
}
