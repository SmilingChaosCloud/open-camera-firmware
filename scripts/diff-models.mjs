#!/usr/bin/env node
/**
 * scripts/diff-models.mjs — Structural cross-model firmware diff helper
 *
 * Usage:
 *   node lumix-upd-toolkit/scripts/diff-models.mjs <fwA> <fwB> [fwC ...]
 *
 * Compares file sizes, header magic/prefixes, Shannon entropy profile (16 slices),
 * and shared printable ASCII strings (length >= 10) in the first 2 MiB.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error('Usage: node scripts/diff-models.mjs <fwA> <fwB> [fwC ...]');
  process.exit(1);
}

function shannonEntropy(buf) {
  if (!buf.length) return 0;
  const counts = new Uint32Array(256);
  for (let i = 0; i < buf.length; i++) counts[buf[i]]++;
  let h = 0;
  for (let i = 0; i < 256; i++) {
    if (!counts[i]) continue;
    const p = counts[i] / buf.length;
    h -= p * Math.log2(p);
  }
  return h;
}

function extractStrings(buf, minLen = 10, limit = 5000) {
  const set = new Set();
  let cur = '';
  for (let i = 0; i < buf.length; i++) {
    const b = buf[i];
    if (b >= 0x20 && b <= 0x7e) {
      cur += String.fromCharCode(b);
    } else {
      if (cur.length >= minLen) {
        set.add(cur.trim());
        if (set.size >= limit) break;
      }
      cur = '';
    }
  }
  return set;
}

const files = args.map(p => {
  const abs = path.resolve(p);
  const buf = fs.readFileSync(abs);
  const slices = 16;
  const step = Math.floor(buf.length / slices);
  const ent = [];
  for (let s = 0; s < slices; s++) {
    const sample = buf.subarray(s * step, Math.min(buf.length, s * step + Math.min(step, 65536)));
    ent.push(shannonEntropy(sample));
  }
  const sha = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
  const magic = buf.subarray(0, 16).toString('hex');
  const strings = extractStrings(buf.subarray(0, Math.min(buf.length, 2 * 1024 * 1024)));
  return { name: path.basename(abs), path: abs, size: buf.length, sha, magic, ent, strings, buf };
});

console.log('=== STRUCTURAL FIRMWARE DIFF ===\n');
for (const f of files) {
  const avgEnt = (f.ent.reduce((a, b) => a + b, 0) / f.ent.length).toFixed(2);
  console.log(`- ${f.name.padEnd(18)} size=${String(f.size).padStart(10)} (${(f.size / 1048576).toFixed(1)} MiB)  sha=${f.sha}  avgH=${avgEnt}  hdr=${f.magic}`);
}

console.log('\n=== ENTROPY PROFILE (16 slices, 0..8 bits/byte) ===');
for (const f of files) {
  console.log(f.name.padEnd(18), f.ent.map(e => e.toFixed(1)).join(' '));
}

// Common prefix length against first file
console.log(`\n=== COMMON BYTE PREFIX VS ${files[0].name} ===`);
for (let i = 1; i < files.length; i++) {
  const max = Math.min(files[0].size, files[i].size, 1024 * 1024);
  let p = 0;
  while (p < max && files[0].buf[p] === files[i].buf[p]) p++;
  const pct = ((files[i].strings.size && files[0].strings.size)
    ? [...files[i].strings].filter(s => files[0].strings.has(s)).length
    : 0);
  console.log(`  vs ${files[i].name.padEnd(18)} prefix=${p} bytes  sharedStrings(first2MiB)=${pct}`);
}
