// In these collections the panel's archive button deletes for good: the backend has no archive for them.
const DELETED_FOR_GOOD = new Set([
  "staff",
  "lectures",
  "elective-groups",
  "lecture-offerings",
  "academic-terms",
]);

function parseRecordDelete(input, init, baseUrl) {
  if (init?.method !== "DELETE") return null;
  try {
    const root = new URL(`${baseUrl.replace(/\/+$/, "")}/cms/collections/`, window.location.href);
    const url = new URL(input, window.location.href);
    if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) return null;

    const [collection, slug, ...rest] = url.pathname.slice(root.pathname.length).split("/");
    // Only a record's own address carries a version; `/drafts` and `/purge` do not.
    if (!slug || rest.length || !url.searchParams.has("version")) return null;
    if (!DELETED_FOR_GOOD.has(collection)) return null;
    return { url, root: root.href, collection, slug: decodeURIComponent(slug) };
  } catch {
    return null;
  }
}

// inscribed answers this one by reloading the record: no error text, and the row stays in the list.
const cancelled = () =>
  new Response(JSON.stringify({ status: 409, reason: "archived" }), {
    status: 409,
    headers: { "Content-Type": "application/problem+json" },
  });

let uninstall = null;

/**
 * Holds the panel's record deletes until `ask(record, headers)` resolves: `null` sends nothing,
 * an object is added to the request's query. inscribed 5 has no hook for this and does not export
 * its transport, so the request is caught at `window.fetch`. Returns the function that undoes it.
 */
export function guardRecordDeletes(baseUrl, ask) {
  uninstall?.();

  const original = window.fetch;
  let active = true;

  async function askThenSend(record, init) {
    const params = await ask(record, init.headers);
    if (!params) return cancelled();
    for (const [name, value] of Object.entries(params)) record.url.searchParams.set(name, value);
    return original.call(window, record.url.href, init);
  }

  function guardedFetch(input, init) {
    const record = active ? parseRecordDelete(input, init, baseUrl) : null;
    return record ? askThenSend(record, init) : original.apply(this, arguments);
  }

  window.fetch = guardedFetch;

  const undo = () => {
    active = false;
    if (window.fetch === guardedFetch) window.fetch = original;
    if (uninstall === undo) uninstall = null;
  };
  uninstall = undo;
  return undo;
}
