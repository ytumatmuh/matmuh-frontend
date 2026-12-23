import LaboratoriesPage from "./components/LaboratoriesPage";
import { pageMetadata } from "@/app/lib/metadata.js";

export const generateMetadata = pageMetadata({
  title: { tr: "Laboratuvarlar", en: "Laboratories" },
  description: {
    tr: "Matematik Mühendisliği Bölümü laboratuvarları, kapasiteleri ve kurulu yazılımları.",
    en: "Laboratories of the Department of Mathematical Engineering, their capacities and installed software.",
  },
});

export default function Page() {
  return <LaboratoriesPage />;
}
