import { getWeeklySchedule, termLabel } from "@/data/schedule";

import DersProgramiPage from "./components/DersProgramiPage";
import { pageMetadata } from "@/app/lib/metadata.js";

export const generateMetadata = pageMetadata({
  title: { tr: "Ders Programı - Lisans", en: "Undergraduate Class Schedule" },
  description: {
    tr: "Matematik Mühendisliği Bölümü lisans haftalık ders programı.",
    en: "Weekly undergraduate class schedule of the Department of Mathematical Engineering.",
  },
});

export default async function Page({ params }) {
  const { locale } = await params;
  const { term, entries } = await getWeeklySchedule({ locale });
  const undergraduate = entries.filter((entry) =>
    entry.degreeLevels.includes("UNDERGRADUATE"),
  );
  return <DersProgramiPage entries={undergraduate} term={termLabel(term)} />;
}
