import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR;

if (!inputDir) {
  throw new Error("MAKEFUN_INPUT_DIR is not set");
}
if (!outputDir) {
  throw new Error("MAKEFUN_OUTPUT_DIR is not set");
}

const inputName = readdirSync(inputDir).find((name) => name.endsWith(".in"));
if (!inputName) {
  throw new Error(`No .in file found in ${inputDir}`);
}

const data: Buffer = readFileSync(join(inputDir, inputName));

const LF = 0x0a;

function reverseBytes(line: Buffer): Buffer {
  const reversed = Buffer.alloc(line.length);
  for (let j = 0; j < line.length; j++) {
    reversed[j] = line[line.length - 1 - j];
  }
  return reversed;
}
const parts: Buffer[] = [];
let start = 0;

for (let i = 0; i < data.length; i++) {
  if (data[i] === LF) {
    parts.push(data.subarray(start, i));
    start = i + 1;
  }
}

const endsWithLf = data.length > 0 && data[data.length - 1] === LF;
if (!endsWithLf && data.length > 0) {
  parts.push(data.subarray(start));
}

const outChunks: Buffer[] = [];
for (let i = 0; i < parts.length; i++) {
  outChunks.push(reverseBytes(parts[i]));
  const isLast = i === parts.length - 1;
  if (endsWithLf || !isLast) {
    outChunks.push(Buffer.from([LF]));
  }
}

mkdirSync(outputDir, { recursive: true });
const outputName = `${inputName.slice(0, -".in".length)}.out`;
writeFileSync(join(outputDir, outputName), Buffer.concat(outChunks));
