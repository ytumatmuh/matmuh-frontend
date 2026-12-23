import SummerSchoolPage from "./components/SummerSchoolPage";
import { pageMetadata } from "@/app/lib/metadata.js";

export const generateMetadata = pageMetadata({
  title: { tr: "Yaz Okulu", en: "Summer School" },
  description: {
    tr: "Yaz okulunda başka üniversiteden veya başka bölümden ders alma koşulları, kredi sınırı, ders içerik uygunluğu ve dilekçeler.",
    en: "Conditions for taking summer school courses at another university or department, the credit limit, course content equivalence and petitions.",
  },
});

export default function Page() {
  return <SummerSchoolPage />;
}
