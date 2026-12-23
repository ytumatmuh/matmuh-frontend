import { getCurriculum } from "@/data/curriculum";

import CurriculumPage from "./components/CurriculumPage";
import { pageMetadata } from "@/app/lib/metadata.js";

export const generateMetadata = pageMetadata({
  title: { tr: "Müfredat & Dersler", en: "Curriculum & Courses" },
  description: {
    tr: "Matematik Mühendisliği Bölümü lisans programı ders planı ve kredi bilgileri",
    en: "Course plan and credits of the undergraduate programme of the Department of Mathematical Engineering",
  },
});

export default async function Page({ params }) {
  const { locale } = await params;
  const semesters = await getCurriculum(locale);
  return <CurriculumPage semesters={semesters} />;
}
