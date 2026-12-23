import CreditsBoard from "./components/CreditsBoard";
import { pageMetadata } from "@/app/lib/metadata.js";

export const generateMetadata = pageMetadata({
  title: { tr: "Emeği Geçenler", en: "Credits" },
  description: {
    tr: "Yıldız Teknik Üniversitesi Matematik Mühendisliği Bölümü sitesini hazırlayan ekip.",
    en: "The team that built the website of the Department of Mathematical Engineering at Yıldız Technical University.",
  },
});

export default function Page() {
  return <CreditsBoard />;
}
