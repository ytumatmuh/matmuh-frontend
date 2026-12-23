import ProjectsPage from "./components/ProjectsPage";
import { pageMetadata } from "@/app/lib/metadata.js";

export const generateMetadata = pageMetadata({
  title: { tr: "Devam Eden Projeler", en: "Ongoing Projects" },
  description: {
    tr: "Matematik Mühendisliği Bölümünde yürütülen araştırma projeleri ve proje kaynakları.",
    en: "Research projects carried out at the Department of Mathematical Engineering, and project resources.",
  },
});

export default function Page() {
  return <ProjectsPage />;
}
