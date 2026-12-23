import YonetimKurullarPage from "./components/YonetimKurullarPage";
import { getStaff } from "@/app/lib/staff.js";
import { pageMetadata } from "@/app/lib/metadata.js";

export const generateMetadata = pageMetadata({
  title: { tr: "Yönetim & Kurullar", en: "Management & Boards" },
  description: {
    tr: "Matematik Mühendisliği Bölümü yönetimi ve Danışma Kurulu üyeleri.",
    en: "Management and Advisory Board members of the Department of Mathematical Engineering.",
  },
});

export default async function Page() {
  return <YonetimKurullarPage initialStaff={await getStaff()} />;
}
