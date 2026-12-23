import { getWeeklySchedule, termLabel } from "@/data/schedule";

import LisansustuDersProgramiPage from "./components/LisansustuDersProgramiPage";
import { pageMetadata } from "@/app/lib/metadata.js";

export const generateMetadata = pageMetadata({
  title: { tr: "Ders Programı - Lisansüstü", en: "Graduate Class Schedule" },
  description: {
    tr: "Matematik Mühendisliği Bölümü lisansüstü haftalık ders programı.",
    en: "Weekly graduate class schedule of the Department of Mathematical Engineering.",
  },
});

const GRADUATE = new Set(["MASTERS", "DOCTORATE"]);

export default async function Page({ params }) {
  const { locale } = await params;
  const { term, entries } = await getWeeklySchedule({ locale });
  const graduate = entries.filter((entry) =>
    entry.degreeLevels.some((level) => GRADUATE.has(level)),
  );
  return <LisansustuDersProgramiPage entries={graduate} term={termLabel(term)} />;
}
