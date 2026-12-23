import CommissionsPage from "./components/CommissionsPage";
import { getStaff } from "@/app/lib/staff.js";
import { pageMetadata } from "@/app/lib/metadata.js";

export const generateMetadata = pageMetadata({
  title: { tr: "Komisyonlar", en: "Commissions" },
  description: {
    tr: "Matematik Mühendisliği Bölümü komisyonları ve üyeleri.",
    en: "Commissions of the Department of Mathematical Engineering and their members.",
  },
});

export default async function Page() {
  return <CommissionsPage initialStaff={await getStaff()} />;
}
