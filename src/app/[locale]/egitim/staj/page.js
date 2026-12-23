import InternshipPage from "./components/InternshipPage";
import { getStaff } from "@/app/lib/staff.js";
import { pageMetadata } from "@/app/lib/metadata.js";

export const generateMetadata = pageMetadata({
  title: { tr: "Staj İşlemleri", en: "Internship Procedures" },
  description: {
    tr: "Matematik Mühendisliği Bölümü zorunlu staj esasları, süreç adımları, başvuru ve değerlendirme belgeleri.",
    en: "Compulsory internship guidelines, process steps, and application and assessment documents of the Department of Mathematical Engineering.",
  },
});

export default async function Page() {
  return <InternshipPage initialStaff={await getStaff()} />;
}
