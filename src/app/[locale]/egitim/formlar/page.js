import { Briefcase, BookOpen, Sun } from "lucide-react";

import RelatedPages from "@/app/components/RelatedPages";
import QuickLinks from "@/app/components/QuickLinks";
import FormsPage from "./components/FormsPage";
import { pageMetadata } from "@/app/lib/metadata.js";

export const generateMetadata = pageMetadata({
  title: { tr: "Formlar / Belgeler", en: "Forms / Documents" },
  description: {
    tr: "Matematik Mühendisliği Bölümü öğrenci dilekçeleri ve akademik-idari personel formları.",
    en: "Student petitions and academic and administrative staff forms of the Department of Mathematical Engineering.",
  },
});

const RELATED = [
  { label: "Staj İşlemleri", href: "/egitim/staj", icon: Briefcase },
  { label: "Yaz Okulu", href: "/egitim/yaz-okulu", icon: Sun },
  { label: "Müfredat", href: "/egitim/mufredat", icon: BookOpen },
];

export default function Page() {
  return (
    <FormsPage
      sidebar={
        <div className="flex flex-col gap-6">
          <RelatedPages items={RELATED} />
          <QuickLinks external title="Kurumsal Sistemler" />
        </div>
      }
    />
  );
}
