import LegalPage from "@/app/components/LegalPage";
import { pageMetadata } from "@/app/lib/metadata.js";

export const generateMetadata = pageMetadata({
  title: { tr: "KVKK Aydınlatma Metni", en: "Personal Data Notice" },
  description: {
    tr: "6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında Matematik Mühendisliği Bölümü web sitesine ilişkin aydınlatma metni.",
    en: "Personal data notice for the website of the Department of Mathematical Engineering under the Turkish Personal Data Protection Law no. 6698.",
  },
});

const BODY = `
<p>6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında, Yıldız Teknik Üniversitesi Matematik Mühendisliği Bölümü web sitesi üzerinden işlenen kişisel verilere ilişkin aydınlatma metnidir. Üniversitenin genel aydınlatma metni yandaki bağlantıdan okunabilir.</p>
<h2>Veri sorumlusu</h2>
<p>Yıldız Teknik Üniversitesi</p>
<h2>İşlenen kişisel veriler</h2>
<p>Kimlik ve iletişim bilgileri (ad-soyad, e-posta adresi) ile ders notu yükleyen kullanıcıların yükleme kayıtları işlenir.</p>
<h2>İşleme amacı</h2>
<p>Veriler, siteye giriş yapan kullanıcının kimliğinin doğrulanması, yüklenen ders notlarının incelenmesi ve yayımlanması amacıyla işlenir.</p>
<h2>Aktarım</h2>
<p>Kişisel veriler üçüncü kişilerle paylaşılmaz.</p>
<h2>Haklarınız</h2>
<p>Kanunun 11. maddesi uyarınca kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse buna ilişkin bilgi talep etme, düzeltilmesini veya silinmesini isteme ve işlemeye itiraz etme haklarına sahipsiniz.</p>
<h2>Başvuru</h2>
<p>Bu haklarınıza ilişkin taleplerinizi üniversitenin aydınlatma metninde belirtilen kanallardan iletebilirsiniz.</p>
`;

export default function Page() {
  return (
    <LegalPage
      title="KVKK Aydınlatma Metni"
      subtitle="6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında bilgilendirme"
      body={BODY.trim()}
    />
  );
}
