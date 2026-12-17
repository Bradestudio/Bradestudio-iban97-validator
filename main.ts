// IBAN-97 single-pass validator.
// One pass over the raw bytes: spaces skipped, a-z upper-cased in place,
// pattern checked positionally, no BigInt, no regex, no per-line strings.
// The rearranged number is suffix * 10^6 + prefix (the first 4 chars expand
// to exactly 6 digits), and 10^6 mod 97 = 27, so the checksum is
// ((suffix mod 97) * 27 + prefix) mod 97 == 1. The suffix accumulator is
// reduced mod 97 only when it passes 10^7, staying a small exact integer.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

let inputPath = null;
let outputPath = null;
try {
  for (const f of readdirSync('/input')) {
    if (f.endsWith('.in')) {
      inputPath = '/input/' + f;
      outputPath = '/output/' + f.slice(0, -3) + '.out';
      break;
    }
  }
} catch {}
const buf = inputPath ? readFileSync(inputPath) : readFileSync(0);
const n = buf.length;
// Worst case: 1 input byte (LF) per line -> 11 output bytes ("XX INVALID\n").
const out = Buffer.allocUnsafe(n * 11 + 16);
let o = 0;

let pos = 0; // cleaned chars seen on this line
let cc0 = 88, cc1 = 88; // 'X','X'
let a0 = 88, a1 = 88; // answer country bytes when skipping
let pre = 0; // expanded value of first 4 chars (6 digits)
let acc = 0; // suffix accumulator, reduced lazily

let skip = 0; // answer already decided INVALID; scan to LF

for (let i = 0; i < n; i++) {
  let b = buf[i];
  if (b === 10) {
    // End of line: emit answer.
    if (skip) {
      out[o++] = a0; out[o++] = a1;
      out[o++] = 32; out[o++] = 73; out[o++] = 78; out[o++] = 86;
      out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
    } else if (pos >= 15 && ((acc % 97) * 27 + pre) % 97 === 1) {
      out[o++] = cc0; out[o++] = cc1;
      out[o++] = 32; out[o++] = 86; out[o++] = 65; out[o++] = 76;
      out[o++] = 73; out[o++] = 68; out[o++] = 10;
    } else if (pos >= 2) {
      out[o++] = cc0; out[o++] = cc1;
      out[o++] = 32; out[o++] = 73; out[o++] = 78; out[o++] = 86;
      out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
    } else {
      out[o++] = 88; out[o++] = 88;
      out[o++] = 32; out[o++] = 73; out[o++] = 78; out[o++] = 86;
      out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
    }
    pos = 0; cc0 = 88; cc1 = 88; pre = 0; acc = 0; skip = 0;
    continue;
  }
  if (skip || b === 32) continue;
  if (b >= 97 && b <= 122) b -= 32;
  if (pos >= 4) {
    if (pos === 34) { a0 = cc0; a1 = cc1; skip = 1; continue; }
    if (b >= 48 && b <= 57) {
      if (acc >= 10000000) acc %= 97;
      acc = acc * 10 + (b - 48); pos++;
    } else if (b >= 65 && b <= 90) {
      if (acc >= 10000000) acc %= 97;
      acc = acc * 100 + (b - 55); pos++;
    } else { a0 = cc0; a1 = cc1; skip = 1; }
  } else if (pos === 0) {
    if (b >= 65 && b <= 90) { cc0 = b; pos = 1; }
    else { a0 = 88; a1 = 88; skip = 1; }
  } else if (pos === 1) {
    if (b >= 65 && b <= 90) { cc1 = b; pre = (cc0 - 55) * 100 + (b - 55); pos = 2; }
    else { a0 = 88; a1 = 88; skip = 1; }
  } else { // pos 2 or 3: check digits
    if (b >= 48 && b <= 57) { pre = pre * 10 + (b - 48); pos++; }
    else { a0 = cc0; a1 = cc1; skip = 1; }
  }
}
// Last line without a trailing LF still gets an answer.
if (n > 0 && buf[n - 1] !== 10) {
  if (skip) {
    out[o++] = a0; out[o++] = a1;
    out[o++] = 32; out[o++] = 73; out[o++] = 78; out[o++] = 86;
    out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
  } else if (pos >= 15 && ((acc % 97) * 27 + pre) % 97 === 1) {
    out[o++] = cc0; out[o++] = cc1;
    out[o++] = 32; out[o++] = 86; out[o++] = 65; out[o++] = 76;
    out[o++] = 73; out[o++] = 68; out[o++] = 10;
  } else if (pos >= 2) {
    out[o++] = cc0; out[o++] = cc1;
    out[o++] = 32; out[o++] = 73; out[o++] = 78; out[o++] = 86;
    out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
  } else {
    out[o++] = 88; out[o++] = 88;
    out[o++] = 32; out[o++] = 73; out[o++] = 78; out[o++] = 86;
    out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
  }
}
const res = out.subarray(0, o);
if (outputPath) writeFileSync(outputPath, res);
else process.stdout.write(res);
