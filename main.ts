// Boost entry for boost-x-daily-20261218-2000.
//
// The real entry lives on X: up to four quote posts answering
// make.fun's newest posts. This program's only job is to read
// POSTS.json from the bot folder and hand a tidy copy of the
// address list to the output folder for grading.
//
// Plain Node standard library, offline by design.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { posts: string[] };

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts: data.posts }, null, 2) + "\n");
console.log(`wrote ${data.posts.length} post address(es)`);
