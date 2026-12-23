"use server";

import { revalidateTag } from "next/cache";
import { revalidateCmsCollection } from "inscribed/actions";
import { cmsCollectionItemTag } from "inscribed/server";

import { recordTag } from "./record-tag.js";

const FEEDS_SCHEDULE = new Set(["lecture-offerings", "academic-terms", "lectures"]);

export async function revalidateCollection(key, slug) {
  await revalidateCmsCollection(key);
  // Next keeps a stale copy when its refetch answers 404, so a removed record
  // would stay readable: its own read has to expire. Without a slug (a write
  // from outside the panel) every record of the collection gets an hour, so a
  // short backend outage still finds a copy.
  if (slug) revalidateTag(cmsCollectionItemTag(key, slug), { expire: 0 });
  else revalidateTag(recordTag(key), { expire: 3600 });
  if (FEEDS_SCHEDULE.has(key)) revalidateTag("schedule", "max");
}
