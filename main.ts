import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Four-line pitch, composed for The Hundred-Play Pitch Jam.
const lines: string[] = [
  "Name: Sixty-Second Sovereign",
  "Hook: You rule a tiny island for exactly one minute, making frantic decrees whose consequences haunt every future reign.",
  "Core loop: In the first 30 seconds, citizens queue with crises—goats in the well, a wedding, a fire—and you tap one of two absurd decrees for each before the bell, watching houses, statues and grudges appear instantly.",
  "Why replay: Each run inherits your previous laws, ruined buildings, named children and family feuds, while seeded crises remix around them; you return to repair, exploit or topple the kingdom your last minute created.",
];

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function validate(pitchLines: string[]): string {
  if (pitchLines.length !== 4) {
    throw new Error(`expected exactly 4 lines, got ${pitchLines.length}`);
  }
  const prefixes = ["Name:", "Hook:", "Core loop:", "Why replay:"];
  pitchLines.forEach((line, index) => {
    if (!line.startsWith(prefixes[index])) {
      throw new Error(`line ${index + 1} must start with ${prefixes[index]}`);
    }
    if (line.trim().length === prefixes[index].length) {
      throw new Error(`line ${index + 1} is empty after its label`);
    }
  });
  const text = pitchLines.join("\n") + "\n";
  const words = countWords(text);
  if (words > 120) throw new Error(`pitch has ${words} words, over 120`);
  if ([...text].length > 800) {
    throw new Error(`pitch has ${[...text].length} characters, over 800`);
  }
  if (text.trim().length === 0) throw new Error("pitch is only whitespace");
  // The hook must stay a single sentence: one terminal full stop only.
  const hook = pitchLines[1].slice(prefixes[1].length).trim();
  if ((hook.match(/\./g) ?? []).length !== 1 || !hook.endsWith(".")) {
    throw new Error("hook must be exactly one sentence");
  }
  return text;
}

const entry = validate(lines);

// Write inside /output only; never remove /output itself.
mkdirSync("/output", { recursive: true });
for (const name of readdirSync("/output")) {
  rmSync(join("/output", name), { recursive: true, force: true });
}
writeFileSync("/output/entry.txt", entry, "utf8");
console.log(
  `wrote /output/entry.txt: ${[...entry].length} chars, ${countWords(entry)} words, ${lines.length} lines`,
);
