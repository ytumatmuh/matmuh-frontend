import { Suspense } from "react";
import SubHeader from "@/app/components/Header/SubHeader";
import PageLayout from "@/app/components/PageLayout";
import QuickLinks from "@/app/components/QuickLinks";
import Panel from "@/app/components/Panel";
import AnnouncementList from "@/app/components/Announcements/AnnouncementList";
import AnnouncementFilters from "@/app/components/Announcements/AnnouncementFilters";
import CategoryChips from "@/app/components/Announcements/CategoryChips";
import Pagination from "@/app/components/Announcements/Pagination";
import NewRecordDialog from "@/app/components/Announcements/NewRecordDialog";
import { PAGE_SIZE, getAnnouncements, getCategoriesWithCounts } from "@/data/content";
import { translate } from "@/i18n";
import { pageMetadata } from "@/app/lib/metadata.js";

export const generateMetadata = pageMetadata({
  title: { tr: "Duyurular", en: "Announcements" },
  description: {
    tr: "Sınav programları, staj, mezuniyet ve ders kayıtlarına ilişkin bölüm duyuruları.",
    en: "Department announcements on exam schedules, internships, graduation and course registration.",
  },
});

export default async function AnnouncementsPage({ params: routeParams, searchParams }) {
  const { locale } = await routeParams;
  const params = await searchParams;
  const category = params?.kategori ?? null;
  const q = params?.q ?? "";
  const page = Math.max(1, Number(params?.sayfa) || 1);

  const [{ items, total }, categories] = await Promise.all([
    getAnnouncements({ category, q, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE, locale }),
    getCategoriesWithCounts(locale),
  ]);

  const activeParams = {};
  if (category) activeParams.kategori = category;
  if (q) activeParams.q = q;

  return (
    <>
      <SubHeader
        title={translate(locale, "Duyurular")}
        subTitle={translate(locale, "Sınav programları, staj, mezuniyet ve bölüm duyuruları")}
      />
      <PageLayout sidebar={<QuickLinks />}>
        <div className="flex flex-col gap-5">
          <Panel className="flex flex-col lg:flex-row lg:items-center gap-4">
            <Suspense fallback={<div className="h-9 w-full sm:max-w-xs rounded-lg bg-primary-500/3" />}>
              <AnnouncementFilters />
            </Suspense>
            <div className="lg:ml-auto">
              <CategoryChips categories={categories} active={category} showCounts />
            </div>
          </Panel>

          <div className="flex items-center justify-between gap-3 px-1">
            <span className="text-xs text-primary-500/70">
              {translate(locale, "{count} duyuru", { count: total })}{q ? ` · ${translate(locale, "\"{q}\" için sonuçlar", { q })}` : ""}
            </span>
            <NewRecordDialog collection="announcements" page="/duyurular/yeni" label="Yeni duyuru" title="Yeni Duyuru" submitLabel="Yayımla" />
          </div>

          <Panel padding="p-2">
            <AnnouncementList items={items} variant="full" locale={locale} />
          </Panel>

          <Pagination
            basePath="/duyurular"
            params={activeParams}
            page={page}
            pageCount={Math.ceil(total / PAGE_SIZE)}
          />
        </div>
      </PageLayout>
    </>
  );
}
