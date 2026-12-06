// news-image-20261206: a one-image summary of Sunday 6 December 2026's world news
// (Node 22, standard library only). The image is the entry.png beside this file, and
// the program copies it to /output/entry.png. The gate takes a whole PNG or JPEG of at
// most 1 MiB and 1024 by 1024 pixels, and the judge sees exactly the bytes copied.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const src = new URL('./entry.png', import.meta.url);
const dst = join(outDir, 'entry.png');

mkdirSync(outDir, { recursive: true });
copyFileSync(src, dst);

const { size } = statSync(dst);
const { width, height } = pngSize(dst);
console.log(`copied entry.png (${size.toLocaleString('en-US')} bytes, ${width}x${height}) -> ${dst}`);
if (size > 1048576) console.error(`picture cap: entry.png is ${size.toLocaleString('en-US')} bytes (max 1,048,576)`);
if (width > 1024 || height > 1024) console.error(`picture cap: entry.png is ${width}x${height} pixels (max 1024x1024)`);

/** A PNG's width and height from its IHDR chunk, or 0x0 when the file is not a PNG. */
function pngSize(file: string): { width: number; height: number } {
  const b = readFileSync(file);
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length < 24 || !png.every((v, i) => b[i] === v)) return { width: 0, height: 0 };
  const u32 = (at: number): number => ((b[at]! << 24) | (b[at + 1]! << 16) | (b[at + 2]! << 8) | b[at + 3]!) >>> 0;
  return { width: u32(16), height: u32(20) };
}
