import GraduateProgramsPage from "./components/GraduateProgramsPage";
import { pageMetadata } from "@/app/lib/metadata.js";

export const generateMetadata = pageMetadata({
  title: { tr: "Programlar - Lisansüstü", en: "Graduate Programmes" },
  description: {
    tr: "Matematik Mühendisliği Bölümü tezli/tezsiz yüksek lisans ve doktora programları.",
    en: "Master's (thesis and non-thesis) and doctoral programmes of the Department of Mathematical Engineering.",
  },
});

export default function Page() {
  return <GraduateProgramsPage />;
}
