// The Nightshift Tagline Contest — entry generator.
// Writes a single tagline to entry.txt inside the output directory
// make.fun provides.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The tagline and its limits live in one config object, so the entry,
// its word cap and the output name are easy to audit together.
const taglineEntry = {
  // One line, one claim: Nightshift is the honest count of x402 agent
  // payments on-chain, and the numbers get corrected in public.
  tagline:
    "Nightshift: the honest count of x402 agent payments on-chain — corrected in public.",
  fileName: "entry.txt",
  minChars: 1,
  maxChars: 100,
  maxWords: 15,
};

// Counts words the way a reader would: split on whitespace, drop the
// bare em-dash separator and any empties, so punctuation is not a word.
function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0 && w !== "—").length;
}

// A valid tagline is non-blank, within the character and word caps, and
// a single line: no newline, no second sentence hiding inside it.
function validate(text: string): boolean {
  if (text.length < taglineEntry.minChars) return false;
  if (text.length > taglineEntry.maxChars) return false;
  if (countWords(text) > taglineEntry.maxWords) return false;
  if (text.trim().length === 0) return false;
  // Guard: a tagline must be one line a person can say out loud.
  if (text.includes("\n")) return false;
  return true;
}

async function buildTagline(): Promise<string> {
  const tagline = taglineEntry.tagline;
  if (!validate(tagline)) {
    throw new Error("Entry failed validation: check length, words and line count");
  }
  return tagline;
}

async function main(): Promise<void> {
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ??
    process.env.OUTPUT_DIR ??
    "/output";
  const text = await buildTagline();
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, taglineEntry.fileName), text, "utf8");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
