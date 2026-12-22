"use client";

import { useCmsRoute } from "inscribed";
import { CircleAlert, Info, X } from "lucide-react";

import { DEFAULT_LOCALE } from "@/i18n";
import { useT } from "@/i18n/useT";
import { useAuth } from "@/lib/auth";

// Who a visitor should turn to, as it ends the sentences below.
const CONTACT = {
  tr: "bölümle iletişime geçin",
  en: "contact the department",
};

const STUDENT_ACCOUNT = {
  title: "Öğrenci hesabı gerekli",
  text: "Yalnızca @std.yildiz.edu.tr uzantılı öğrenci hesaplarıyla giriş yapılabilir. Microsoft'ta başka bir hesap açıksa o hesaptan çıkıp yeniden deneyin.",
};

// The codes are the backend's (`LoginErrorCodes`).
const MESSAGES = new Map([
  ["tenant", STUDENT_ACCOUNT],
  ["email", STUDENT_ACCOUNT],
  [
    "department",
    {
      title: "Giriş bölüm öğrencilerine açık",
      text: "Yalnızca Matematik Mühendisliği (Türkçe ve İngilizce) öğrencileri giriş yapabilir. Bölümün öğrencisiyseniz {contact}.",
    },
  ],
  [
    "unavailable",
    {
      title: "Microsoft'a ulaşılamadı",
      text: "Bu yüzden giriş yapılamadı. Birkaç dakika sonra yeniden deneyin.",
    },
  ],
  [
    "incomplete",
    {
      title: "Giriş tamamlanmadı",
      text: "Giriş iptal edildi ya da süresi doldu. Dilediğinizde yeniden giriş yapabilirsiniz.",
      calm: true,
    },
  ],
]);

const ANY_OTHER = {
  title: "Giriş yapılamadı",
  text: "Beklenmeyen bir sorun oluştu. Biraz sonra yeniden deneyin, sorun sürerse {contact}.",
};

export default function SignInError() {
  const t = useT();
  const { locale } = useCmsRoute();
  const { signInError, dismissSignInError } = useAuth();
  const message = signInError === null ? null : (MESSAGES.get(signInError) ?? ANY_OTHER);
  const Icon = message?.calm ? Info : CircleAlert;

  // The empty region stays in the page: screen readers announce what is added to
  // a live region, not a region that arrives together with its text.
  return (
    <div
      role="alert"
      className="fixed inset-x-3 top-[calc(var(--header-h)+0.75rem)] z-90 sm:left-auto sm:right-6 sm:w-96"
    >
      {message && (
        <div className="flex items-start gap-3 rounded-xl bg-white py-3 pr-2 pl-4 shadow-popover ring-1 ring-primary-500/10">
          <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-secondary-700" />
          <div className="min-w-0 flex-1 py-px">
            <p className="text-[13px] font-semibold text-primary-700">{t(message.title)}</p>
            <p className="mt-1 text-[12px] leading-relaxed wrap-break-word text-primary-500/75">
              {t(message.text, { contact: CONTACT[locale] ?? CONTACT[DEFAULT_LOCALE] })}
            </p>
          </div>
          <button
            type="button"
            onClick={dismissSignInError}
            aria-label={t("Kapat")}
            className="shrink-0 rounded-lg p-2 text-primary-500/70 transition-colors hover:bg-primary-500/5 hover:text-primary-500"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
