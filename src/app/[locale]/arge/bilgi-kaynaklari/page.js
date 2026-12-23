import { EditableRegion } from "inscribed";

import SubHeader from "@/app/components/Header/SubHeader";
import InformationSources from "./components/InformationSources";
import { pageMetadata } from "@/app/lib/metadata.js";

export const generateMetadata = pageMetadata({
  title: { tr: "Bilgi Kaynakları", en: "Information Resources" },
  description: {
    tr: "Bölümümüzün önerdiği e-kütüphane, veri tabanı ve akademik kaynak bağlantıları.",
    en: "Links to e-libraries, databases and academic resources recommended by our department.",
  },
});

export default function InformationSourcesPage() {
  return (
    <>
      <SubHeader
        title={
          <EditableRegion
            blockPath="page.title"
            blockType="ShortText"
            defaultValue={{ tr: "Bilgi Kaynakları", en: "Information Resources" }}
          />
        }
        subTitle={
          <EditableRegion
            blockPath="page.subtitle"
            blockType="ShortText"
            defaultValue={{
              tr: "Eğitim ve araştırma süreçlerinizi destekleyen dijital kaynaklar",
              en: "Digital resources supporting your education and research processes",
            }}
          />
        }
      />
      <InformationSources />
    </>
  );
}
