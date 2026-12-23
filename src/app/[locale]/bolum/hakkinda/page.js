import { EditableRegion } from "inscribed";

import SubHeader from "@/app/components/Header/SubHeader";
import { getStaffCounts } from "@/app/lib/staff.js";
import { getCurriculumSummary } from "@/data/curriculum";
import DepartmentInfo from "./components/DepartmentInfo";
import { pageMetadata } from "@/app/lib/metadata.js";

export const generateMetadata = pageMetadata({
  title: { tr: "Bölüm Hakkında", en: "About the Department" },
  description: {
    tr: "Matematik Mühendisliği Bölümü tarihçesi, misyon ve vizyonu, çalışma alanları ve program bilgileri.",
    en: "History, mission and vision, fields of study and programme information of the Department of Mathematical Engineering.",
  },
});

export default async function Page() {
  const [staff, curriculum] = await Promise.all([getStaffCounts(), getCurriculumSummary()]);

  return (
    <>
      <SubHeader
        title={
          <EditableRegion
            blockPath="page.title"
            blockType="ShortText"
            defaultValue={{ tr: "Bölüm Hakkında", en: "About the Department" }}
          />
        }
        subTitle={
          <EditableRegion
            blockPath="page.subtitle"
            blockType="ShortText"
            defaultValue={{
              tr: "Matematik Mühendisliği; Tarih, Vizyon & Çalışma Alanları",
              en: "Mathematical Engineering; History, Vision & Fields of Study",
            }}
          />
        }
      />
      <DepartmentInfo staff={staff} curriculum={curriculum} />
    </>
  );
}
