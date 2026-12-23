import "./globals.css";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Providers } from "@/app/providers";
import { getCmsRoute } from "@/app/lib/cms.jsx";


const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jbMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jb-mono",
});

export const SITE_URL = "https://matmuh.yildiz.edu.tr";
const SITE = {
  tr: {
    name: "YTÜ Matematik Mühendisliği",
    title: "YTÜ Matematik Mühendisliği | Yıldız Teknik Üniversitesi",
    description:
      "Yıldız Teknik Üniversitesi Matematik Mühendisliği Bölümü: müfredat, ders programları, personel, duyurular ve haberler.",
    ogLocale: "tr_TR",
  },
  en: {
    name: "YTU Mathematical Engineering",
    title: "YTU Mathematical Engineering | Yıldız Technical University",
    description:
      "Department of Mathematical Engineering at Yıldız Technical University: curriculum, class schedules, staff, announcements and news.",
    ogLocale: "en_US",
  },
};

export async function generateMetadata() {
  const { locale } = await getCmsRoute();
  const site = SITE[locale] ?? SITE.tr;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: site.title,
      template: `%s | ${site.name}`,
    },
    description: site.description,
    openGraph: {
      type: "website",
      locale: site.ogLocale,
      siteName: site.name,
      title: site.title,
      description: site.description,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export const viewport = {
  interactiveWidget: "resizes-content",
};

export default async function RootLayout({ children }) {
  const { locale } = await getCmsRoute();

  return (
    <html
      lang={locale ?? "tr"}
      className={`${inter.variable} ${jbMono.variable}`}
    >
      <Providers>
        <body
          className="font-sans antialiased bg-background"
          suppressHydrationWarning
        >
          {children}
        </body>
      </Providers>
    </html>
  );
}
