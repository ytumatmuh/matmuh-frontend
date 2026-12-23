"use client";

import { useEffect, useRef, useState } from "react";

import Modal from "@/app/components/Modal";
import { guardRecordDeletes } from "@/app/lib/record-delete-guard.js";
import { useT } from "@/i18n/useT";

const LOAD_TIMEOUT_MS = 5000;
// The second half of a double click on the panel's button would land on the dialog.
const SETTLE_MS = 400;

// What disappears together with the record.
const ALSO_GONE = {
  lectures:
    "Dersin açıldığı dönemler, ders saatleri, öğrencilerin ders kayıtları, sınav tarihleri ve ders notları da silinir.",
  "lecture-offerings": "Ders saatleri, öğrencilerin ders kayıtları ve sınav tarihleri de silinir.",
  "academic-terms": "Bu dönemin ders saatleri haftalık programda ve takvimde görünmez olur.",
};

async function read(url, headers, pick) {
  try {
    const res = await fetch(url, {
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(LOAD_TIMEOUT_MS),
    });
    return res.ok ? pick(await res.json()) : null;
  } catch {
    return null;
  }
}

async function describe({ root, collection, slug }, headers) {
  const value = encodeURIComponent(slug);
  const [name, count] = await Promise.all([
    read(`${root}${collection}/lookup?slugs=${value}`, headers, (body) => body.items?.[0]?.label),
    collection === "staff"
      ? read(`${root}lecture-offerings?staffSlug=${value}&limit=1`, headers, (body) =>
          Number.isInteger(body.total) ? body.total : null,
        )
      : null,
  ]);
  return { collection, slug, name: name || slug, count };
}

// The panel disables its button while it waits, which drops the focus to the page.
function returnFocus(button) {
  let tries = 0;
  const timer = setInterval(() => {
    const active = document.activeElement;
    const movedOn = active && active !== document.body && !active.closest('[role="dialog"]');
    const waiting = button?.isConnected && !movedOn && button.disabled && ++tries < 100;
    if (waiting) return;
    clearInterval(timer);
    if (button?.isConnected && !movedOn) button.focus();
  }, 50);
}

export default function RecordDeleteDialog({ baseUrl }) {
  const t = useT();
  const [question, setQuestion] = useState(null);
  const [open, setOpen] = useState(false);
  const answerRef = useRef(null);
  const openedAtRef = useRef(0);
  const defaultRef = useRef(null);

  useEffect(() => {
    let lastButton = null;
    const rememberButton = (event) => {
      lastButton = event.target.closest?.("button") ?? null;
    };
    window.addEventListener("click", rememberButton, true);

    const ask = (record, headers) =>
      new Promise((resolve) => {
        answerRef.current?.(null);
        const button = lastButton;
        const answer = (params) => {
          answerRef.current = null;
          setOpen(false);
          resolve(params);
          returnFocus(button);
        };
        answerRef.current = answer;
        describe(record, headers).then((next) => {
          if (answerRef.current !== answer) return;
          openedAtRef.current = performance.now();
          setQuestion(next);
          setOpen(true);
        });
      });

    const undo = guardRecordDeletes(baseUrl, ask);
    return () => {
      undo();
      window.removeEventListener("click", rememberButton, true);
      answerRef.current?.(null);
    };
  }, [baseUrl]);

  useEffect(() => {
    if (open) defaultRef.current?.focus();
  }, [open, question]);

  if (!question) return null;

  const choose = (params) => {
    if (performance.now() - openedAtRef.current > SETTLE_MS) answerRef.current?.(params);
  };
  const cancel = () => choose(null);

  const { collection, slug, name, count } = question;
  const isStaff = collection === "staff";
  const hasHistory = isStaff && count !== 0;
  const title = t("{name} silinsin mi?", { name });

  return (
    <Modal
      open={open}
      onClose={cancel}
      label={title}
      contentClassName="flex overflow-y-auto px-3 py-14 sm:px-6"
    >
      <div
        // A held Enter repeats into the button that just took the focus.
        onKeyDown={(event) => {
          if (event.repeat && event.key === "Enter") event.preventDefault();
        }}
        className="m-auto w-full max-w-md rounded-xl bg-white shadow-2xl"
      >
        <h2 className="border-b border-primary-500/8 px-5 py-3.5 text-sm font-semibold break-words text-primary-600">
          {title}
        </h2>

        {hasHistory ? (
          <div className="space-y-2.5 px-5 py-4">
            <p className="text-[13px] text-primary-500/80">
              {t("Geçmişte verdiği dersler ne olsun?")}
            </p>
            <Choice
              ref={defaultRef}
              onClick={() => choose({ history: "keep" })}
              className="border-secondary-500/40 bg-secondary-500/10 hover:bg-secondary-500/15"
              title={t("Geçmiş kalsın")}
              titleClassName="text-secondary-700"
            >
              {t(
                "Kişi personel sayfasından kalkar; geçmişte verdiği dersler, ders notları, öğrenci kayıtları ve sınav tarihleri kalır, derslerde adı yazı olarak görünür.",
              )}
            </Choice>
            <Choice
              onClick={() => choose({ history: "delete" })}
              className="border-red-700/25 hover:bg-red-700/5"
              title={t("Her şey silinsin")}
              titleClassName="text-red-700"
            >
              {t(
                "Verdiği dersler, ders saatleri, öğrencilerin ders kayıtları ve sınav tarihleri kalıcı olarak silinir, geri getirilemez.",
              )}{" "}
              <strong className="mt-1 block font-semibold text-red-700">
                {count === null
                  ? t("Kaç ders kaydının silineceği öğrenilemedi.")
                  : t("Silinecek ders kaydı: {count}", { count })}
              </strong>
            </Choice>
          </div>
        ) : (
          <div className="space-y-2 px-5 py-4 text-[13px] leading-relaxed text-primary-500/80">
            {isStaff ? (
              <p>{t("Kişi kalıcı olarak silinecek. Adına kayıtlı ders yok.")}</p>
            ) : (
              <>
                <p className="font-mono text-[11px] break-all text-primary-500/70">{slug}</p>
                <p>{t("Bu kayıt kalıcı olarak silinecek.")}</p>
                {ALSO_GONE[collection] && <p>{t(ALSO_GONE[collection])}</p>}
              </>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2 border-t border-primary-500/8 px-5 py-3">
          <button
            ref={hasHistory ? undefined : defaultRef}
            type="button"
            onClick={cancel}
            className="rounded-md px-4 py-2 text-[12px] font-medium text-primary-500/70 transition-colors hover:bg-primary-500/5 hover:text-primary-500"
          >
            {t("Vazgeç")}
          </button>
          {!hasHistory && (
            <button
              type="button"
              onClick={() => choose(isStaff ? { history: "keep" } : {})}
              className="rounded-md bg-red-600 px-4 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-red-700"
            >
              {t("Sil")}
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}

function Choice({ ref, onClick, className, title, titleClassName, children }) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      className={`block w-full rounded-lg border px-4 py-3 text-left transition-colors ${className}`}
    >
      <span className={`block text-[13px] font-semibold ${titleClassName}`}>{title}</span>{" "}
      <span className="mt-1 block text-[12px] leading-relaxed text-primary-500/80">{children}</span>
    </button>
  );
}
