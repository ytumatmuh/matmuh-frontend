import ErasmusPage from "./components/ErasmusPage";
import { getStaff } from "@/app/lib/staff.js";
import { pageMetadata } from "@/app/lib/metadata.js";

export const generateMetadata = pageMetadata({
  title: { tr: "Erasmus+", en: "Erasmus+" },
  description: {
    tr: "Matematik Mühendisliği Bölümü Erasmus+ koordinatörleri, ikili anlaşmalar ve staj hareketliliği.",
    en: "Erasmus+ coordinators, bilateral agreements and internship mobility at the Department of Mathematical Engineering.",
  },
});

export default async function Page() {
  return <ErasmusPage initialStaff={await getStaff()} />;
}
