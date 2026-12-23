"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import { CmsProvider } from "inscribed";

import RecordDeleteDialog from "@/app/components/CmsPanels/RecordDeleteDialog.jsx";
import { useAuth } from "@/lib/auth";

import { blockPages, recordPages, warmPages } from "./warm-pages.js";

/**
 * @file Plugs our auth layer into inscribed's consumer-auth seams.
 *
 * `isAdmin` is derived from the live in-memory token, not a server cookie: the
 * access_token cookie is 15-min and unreadable cross-origin in dev, so relying
 * on it server-side would drop the drawer. The token is refreshed by the auth
 * client, so the drawer mounts as soon as an editor's session resolves after
 * hydration. Injecting `isAdmin` only decides whether the editing UI shows;
 * authorization stays the backend's (writes carry the Bearer, 403 otherwise).
 *
 * An editor can switch the editing UI off from the profile menu to read the
 * site as a visitor. The preference is per-browser and never widens access:
 * it can only turn `isAdmin` off, never on.
 */

const EDIT_ROLES = ["ROLE_ADMIN", "ROLE_EDITOR"];
const STORAGE_KEY = "mm-cms-editing";
// The new version is fetched behind the response to the warm-up request.
const REFRESH_DELAY_MS = 500;

const DEV_FORCE_ADMIN =
  process.env.NODE_ENV !== "production" &&
  process.env.NEXT_PUBLIC_CMS_FAKE_ADMIN === "1";

const listeners = new Set();

function storage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function notify() {
  for (const listener of listeners) listener();
}

function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", notify);
  };
}

const getSnapshot = () => storage()?.getItem(STORAGE_KEY) !== "0";
const getServerSnapshot = () => true;

const EditingContext = createContext({
  canEdit: false,
  editing: true,
  setEditing: () => {},
  openPanel: () => {},
  openRequest: 0,
});

export function useCmsEditing() {
  return useContext(EditingContext);
}

export function useIsEditor() {
  const { canEdit, editing } = useCmsEditing();
  return canEdit && editing;
}

export function AppCmsProvider({
  panels,
  onAfterSave,
  onAfterCollectionSave,
  children,
  ...props
}) {
  const { user, getAccessToken, signOut } = useAuth();
  const router = useRouter();
  const [openRequest, setOpenRequest] = useState(0);
  const editing = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const canEdit =
    DEV_FORCE_ADMIN ||
    !!user?.authorities?.some((role) => EDIT_ROLES.includes(role));

  // A panel's `requiresRole` is ours, not inscribed's: the drawer mounts for
  // every editor, so an area only some of them may open has to be dropped
  // before it becomes a rail button that opens a 403.
  const allowedPanels = useMemo(() => {
    const kept = (panels ?? []).filter(
      (panel) =>
        !panel.requiresRole ||
        DEV_FORCE_ADMIN ||
        user?.authorities?.includes(panel.requiresRole),
    );
    return kept.length ? kept : undefined;
  }, [panels, user]);

  const openPanel = useCallback((panelLabel) => {
    setOpenRequest((n) => n + 1);
    const handle = document.querySelector(".inscribed-handle");
    const select = () =>
      document
        .querySelector(`.inscribed-rail-btn[aria-label="${panelLabel}"]`)
        ?.click();

    if (handle?.getAttribute("aria-expanded") === "true") {
      select();
      return;
    }

    handle?.click();
    requestAnimationFrame(select);
  }, []);

  const setEditing = useCallback((next) => {
    storage()?.setItem(STORAGE_KEY, next ? "1" : "0");
    notify();
  }, []);

  const afterSave = useCallback(
    async (slug, locale) => {
      await onAfterSave(slug, locale);
      void warmPages(blockPages(locale));
    },
    [onAfterSave],
  );

  // The refresh drops the pages this browser holds (`staleTimes`), so a link opens the new list.
  // Not after a block: the panel already shows it everywhere, and a refresh that
  // comes back with the old version would take the editor's next draft with it.
  const afterCollectionSave = useCallback(
    async (key, slug) => {
      await onAfterCollectionSave(key, slug);
      void warmPages(recordPages(key, slug)).then(() =>
        setTimeout(() => router.refresh(), REFRESH_DELAY_MS),
      );
    },
    [onAfterCollectionSave, router],
  );

  const editingValue = useMemo(
    () => ({ canEdit, editing, setEditing, openPanel, openRequest }),
    [canEdit, editing, setEditing, openPanel, openRequest],
  );

  const userInfo = useMemo(
    () => (user ? { name: user.name, email: user.email, image: null } : null),
    [user],
  );

  const onSignOut = useCallback(() => void signOut(), [signOut]);

  return (
    <EditingContext.Provider value={editingValue}>
      <CmsProvider
        {...props}
        onAfterSave={afterSave}
        onAfterCollectionSave={afterCollectionSave}
        panels={allowedPanels}
        isAdmin={canEdit && editing}
        getAccessToken={getAccessToken}
        userInfo={userInfo}
        onSignOut={onSignOut}
      >
        {children}
        {canEdit && editing && <RecordDeleteDialog baseUrl={props.config.baseUrl} />}
      </CmsProvider>
    </EditingContext.Provider>
  );
}
