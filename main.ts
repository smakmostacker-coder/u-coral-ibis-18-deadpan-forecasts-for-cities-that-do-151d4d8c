// Deadpan Forecasts for Cities That Do Not Exist — make.fun entry
// Writes exactly one deadpan weather forecast line to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt).
// Node 22+, standard library only. No network, no randomness, no secrets.
//
// The entry: a forecast for Dribbleton, a city that does not exist —
// rain falling upwards, measured precisely, reported with a straight
// face. The absurdity is in the weather; the tone is pure broadcast.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Tonight in Dribbleton: 23 mm of rain falling upwards at 70 km/h, with umbrellas expected to be returned to their owners by registered post.";

// A forecast only works as broadcast copy if it carries at least one
// concrete detail — a number or a measurement the viewer can picture.
// Dribbleton's line has two (23 mm, 70 km/h); refuse to ship it if
// either ever goes missing in a later edit.
function hasConcreteDetail(text: string): boolean {
  return /\d/.test(text) && /(mm|km\/h|cm|°C|percent|%)/.test(text);
}

function validate(text: string): void {
  if (text.length === 0) {
    throw new Error("entry must not be empty");
  }
  // Gate: /output/entry.txt must be UTF-8 text of 1 to 160 characters,
  // not only white space. Count code points, not UTF-16 units.
  const chars = [...text];
  if (chars.length < 1 || chars.length > 160) {
    throw new Error(`entry must be 1-160 characters, got ${chars.length}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (!hasConcreteDetail(text)) {
    throw new Error("entry must carry a concrete number or measurement");
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
validate(ENTRY);
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");
// Read the file back and re-check it: the program only exits cleanly
// when what is on disk is exactly the validated entry, byte for byte.
const written = readFileSync(outPath, "utf8");
if (written !== ENTRY) {
  throw new Error("entry.txt on disk does not match the validated entry");
}
validate(written);
