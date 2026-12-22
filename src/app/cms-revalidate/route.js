import { createHash, timingSafeEqual } from "node:crypto";

import { revalidateCollection } from "@/app/lib/cms-actions.js";

// The keys the backend registers. Keep them all: it refreshes every one on startup.
const COLLECTIONS = new Set([
  "academic-terms",
  "announcements",
  "elective-groups",
  "lecture-offerings",
  "lectures",
  "news",
  "staff",
]);

const digest = (value) => createHash("sha256").update(value).digest();

const reply = (status, body) => Response.json(body, { status });

// Called by the backend after a write that did not go through the CMS panel.
export async function POST(request) {
  const secret = process.env.CMS_REVALIDATE_SECRET;
  if (!secret?.trim()) return reply(503, { error: "revalidation is not configured" });

  const given = request.headers.get("authorization") ?? "";
  if (!timingSafeEqual(digest(given), digest(`Bearer ${secret}`))) {
    return reply(401, { error: "unauthorized" });
  }

  const body = await request.json().catch(() => null);
  const keys = body?.collections;
  if (!Array.isArray(keys) || keys.some((key) => typeof key !== "string")) {
    return reply(400, { error: "expected { collections: string[] }" });
  }

  // A key this build does not know yet must not hold back the ones it does.
  const known = [...new Set(keys)].filter((key) => COLLECTIONS.has(key));
  if (known.length === 0) return reply(400, { error: "no known collection" });

  await Promise.all(known.map((key) => revalidateCollection(key)));
  return reply(200, { revalidated: known });
}
