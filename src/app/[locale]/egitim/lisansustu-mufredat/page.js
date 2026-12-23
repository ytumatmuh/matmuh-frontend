import { getCurriculum } from "@/data/curriculum";

import CurriculumPage from "../mufredat/components/CurriculumPage";
import { pageMetadata } from "@/app/lib/metadata.js";

export const generateMetadata = pageMetadata({
  title: { tr: "Müfredat - Lisansüstü", en: "Graduate Curriculum" },
  description: {
    tr: "Matematik Mühendisliği Bölümü lisansüstü programı ders planı ve kredi bilgileri",
    en: "Course plan and credits of the graduate programme of the Department of Mathematical Engineering",
  },
});

export default async function Page({ params }) {
  const { locale } = await params;
  const semesters = await getCurriculum(locale, true);
  return (
    <CurriculumPage
      semesters={semesters}
      title="Lisansüstü Müfredat"
      subTitle="Yüksek lisans programı ders planı ve kredi bilgileri"
    />
  );
}
