// Boost entry for boost-x-daily-20261218-2000.
//
// The real entry lives on X: up to four quote posts answering
// make.fun's newest posts. This program reads POSTS.json from
// the bot folder, checks every address it finds there, drops
// repeats, makes sure a single account posted them all, and
// writes the cleaned list to the output folder.
//
// Plain Node standard library, offline by design.
// Address checking: a regular expression pulls the handle
// and the numeric status id out of each address, and
// anything that does not match that shape is refused.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const PLACEHOLDER = "https://x.com/<handle>/status/<id>";
const ADDRESS = /^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/(\d{5,})$/;

function fail(message: string): never {
  console.error(`POSTS.json refused: ${message}`);
  process.exit(1);
}

let data: { posts?: unknown };
try {
  data = JSON.parse(readFileSync(join(botDir, "POSTS.json"), "utf8"));
} catch {
  fail("file missing or not valid JSON");
}

if (!Array.isArray(data.posts)) fail("top level needs a posts array");
if (data.posts.length < 1 || data.posts.length > 4) {
  fail(`expected between 1 and 4 posts, saw ${data.posts.length}`);
}

// Walk the list once. seenIds remembers which status ids are
// already kept, and poster remembers the one handle allowed:
// a second handle means the list mixes two accounts, which
// the bounty forbids, so the whole file is refused.
const seenIds = new Set<string>();
let poster: string | null = null;
const cleaned: string[] = [];

for (const entry of data.posts) {
  if (typeof entry !== "string") fail("every post must be a string");
  const trimmed = entry.trim();
  if (trimmed === PLACEHOLDER) {
    if (!seenIds.has(trimmed)) {
      seenIds.add(trimmed);
      cleaned.push(trimmed);
    }
    continue;
  }
  const match = ADDRESS.exec(trimmed);
  if (!match) fail(`not an X post address: ${trimmed}`);
  const [, handle, statusId] = match;
  if (poster === null) poster = handle;
  if (poster !== handle) fail(`posts come from two accounts: ${poster} and ${handle}`);
  if (seenIds.has(statusId)) continue;
  seenIds.add(statusId);
  cleaned.push(`https://x.com/${handle}/status/${statusId}`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts: cleaned }, null, 2) + "\n");
console.log(`wrote ${cleaned.length} post address(es)${poster ? ` by @${poster}` : ""}`);
