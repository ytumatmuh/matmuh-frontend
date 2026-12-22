"use client";

/**
 * @file Keeps protected files opening on a page that outlived its access cookie.
 * `FileSession` is mounted once and watches every link on the page, so the links
 * themselves stay plain links; `FileEmbed` does the same for an embedded file.
 * While the cookie is good neither of them does anything.
 */

import { useEffect, useState } from "react";
import { Lock, RotateCw } from "lucide-react";

import Modal from "./Modal";
import { SkeletonBlock } from "./Skeleton";
import { useT } from "@/i18n/useT";
import { useAuth } from "@/lib/auth";
import { needsRenewal, renewSession } from "@/lib/file-session";

// The browser saves these instead of showing them, which would leave the tab we
// opened for them blank.
const ALWAYS_SAVED = /\.(docx?|pptx?|xlsx?|zip|rar|7z)$/i;

const linkOf = (event) => event.target.closest?.("a[href]");

const asksForNewTab = (event) =>
  event.button === 1 || event.metaKey || event.ctrlKey || event.shiftKey;

// Set while `FileSession` is mounted.
let reportProblem = () => {};

async function openFile(link, newTab, waitingText) {
  // Opened before the wait: afterwards the browser no longer sees a click behind
  // it and blocks the tab.
  const tab = newTab ? window.open("", "_blank") : null;
  if (tab) {
    tab.opener = null;
    tab.document.title = waitingText;
    tab.document.body.textContent = waitingText;
  }

  const problem = await renewSession();
  if (problem) {
    tab?.close();
    reportProblem({ problem, onRetry: () => openFile(link, newTab, waitingText) });
  } else if (!tab) {
    link.click();
  } else if (!tab.closed) {
    tab.location.replace(link.href);
  }
}

function FileProblem({ problem, onRetry }) {
  const t = useT();
  const { signIn } = useAuth();
  const expired = problem === "signin";
  const Icon = expired ? Lock : RotateCw;

  return (
    <div role="alert" className="flex flex-col items-center gap-3 px-6 py-10 text-center">
      <p className="text-[15px] font-bold text-primary-700">
        {expired ? t("Giriş Yapmanız Gerekmektedir") : t("Dosya açılamadı")}
      </p>
      <p className="max-w-sm text-[13px] leading-relaxed text-primary-500/70">
        {expired
          ? t("Bu dosya yalnızca giriş yapan kullanıcılara açık. Oturumunuz sona erdiyse yeniden giriş yapın.")
          : t("Sunucuya ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin.")}
      </p>
      <button
        type="button"
        onClick={() => (expired ? signIn() : onRetry())}
        className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-secondary-500 px-4 py-2 text-[13px] font-medium text-primary-500 transition-opacity hover:opacity-90"
      >
        <Icon className="size-3.5" />
        {expired ? t("Giriş yap") : t("Tekrar dene")}
      </button>
    </div>
  );
}

export function FileEmbed({ href, label, image = false }) {
  const [state, setState] = useState(() => (needsRenewal(href) ? "waiting" : "ready"));

  useEffect(() => {
    if (state !== "waiting") return undefined;
    let alive = true;
    renewSession().then((problem) => {
      // Losing the session can take the preview away with the list behind it, so
      // that one is also said where it stays on screen.
      if (problem === "signin") reportProblem({ problem });
      if (alive) setState(problem ?? "ready");
    });
    return () => {
      alive = false;
    };
  }, [state]);

  if (state === "waiting") return <SkeletonBlock className="h-full" />;
  if (state !== "ready") {
    return (
      <div className="flex h-full items-center justify-center">
        <FileProblem problem={state} onRetry={() => setState("waiting")} />
      </div>
    );
  }
  return image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={href} alt={label} className="h-full w-full object-contain" />
  ) : (
    <iframe src={href} title={label} className="h-full w-full border-0" />
  );
}

export default function FileSession() {
  const t = useT();
  const [failure, setFailure] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    reportProblem = (next) => {
      setFailure(next);
      setOpen(true);
    };
    return () => {
      reportProblem = () => {};
    };
  }, []);

  useEffect(() => {
    const onClick = (event) => {
      const link = linkOf(event);
      if (!link || event.button === 2 || !needsRenewal(link.href)) return;
      if (link.dataset.opensPreview && !asksForNewTab(event)) return;

      event.preventDefault();
      const newTab =
        !ALWAYS_SAVED.test(link.pathname) &&
        (asksForNewTab(event) || (link.target === "_blank" && !link.hasAttribute("download")));
      // A copy outside the page: clicking it does what the link does without
      // coming back through here.
      const copy = link.cloneNode();
      if (!newTab) copy.removeAttribute("target");
      openFile(copy, newTab, t("Dosya açılıyor…"));
    };

    // The menu's own "open in new tab" cannot be held back; renewing while the
    // menu is open is the most that can be done for it.
    const onContextMenu = (event) => {
      const link = linkOf(event);
      if (link && needsRenewal(link.href)) renewSession();
    };

    // On the way down, because `Modal` stops clicks from bubbling out of it.
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    document.addEventListener("contextmenu", onContextMenu, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
      document.removeEventListener("contextmenu", onContextMenu, true);
    };
  }, [t]);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onClose={close}
      label={t("Dosya açılamadı")}
      contentClassName="flex items-center justify-center px-3"
    >
      <div className="rounded-xl bg-white">
        <FileProblem
          problem={failure?.problem}
          onRetry={() => {
            close();
            failure.onRetry();
          }}
        />
      </div>
    </Modal>
  );
}
