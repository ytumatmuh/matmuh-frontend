import SubHeader from "@/app/components/Header/SubHeader";
import PageLayout from "@/app/components/PageLayout";
import NewsCard from "@/app/components/Announcements/NewsCard";
import Pagination from "@/app/components/Announcements/Pagination";
import NewRecordDialog from "@/app/components/Announcements/NewRecordDialog";
import { getNews } from "@/data/content";
import { translate } from "@/i18n";
import { pageMetadata } from "@/app/lib/metadata.js";

const PER_PAGE = 12;

export const revalidate = 3600;

export const generateMetadata = pageMetadata({
  title: { tr: "Haberler | YTÜ Matematik Mühendisliği", en: "News" },
  description: {
    tr: "Bölümümüzden mezuniyet törenleri, kariyer etkinlikleri ve duyurulan programlara ilişkin haberler.",
    en: "News from our department on graduation ceremonies, career events and announced programmes.",
  },
});

export default async function NewsPage({ params: routeParams, searchParams }) {
  const { locale } = await routeParams;
  const params = await searchParams;
  const page = Math.max(1, Number(params?.sayfa) || 1);

  const { items, total } = await getNews({ limit: PER_PAGE, offset: (page - 1) * PER_PAGE, locale });

  return (
    <>
      <SubHeader
        title={translate(locale, "Haberler")}
        subTitle={translate(locale, "Mezuniyet törenleri, kariyer etkinlikleri ve bölüm haberleri")}
      />
      <PageLayout>
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3 px-1">
            <span className="text-xs text-primary-500/70">{translate(locale, "{count} haber", { count: total })}</span>
            <NewRecordDialog collection="news" page="/haberler/yeni" label="Yeni haber" title="Yeni Haber" submitLabel="Yayımla" />
          </div>

          {items.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {items.map((item, index) => (
                <NewsCard key={item.id} item={item} locale={locale} priority={index < 3} />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center text-sm text-primary-500/70 font-medium border border-dashed border-primary-500/10 rounded-xl">
              {translate(locale, "Henüz haber yayımlanmadı.")}
            </div>
          )}

          <Pagination
            basePath="/haberler"
            params={{}}
            page={page}
            pageCount={Math.ceil(total / PER_PAGE)}
          />
        </div>
      </PageLayout>
    </>
  );
}
