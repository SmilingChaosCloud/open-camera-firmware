#!/usr/bin/env node
/**
 * scripts/roundtrip-test.mjs — Automated non-regression suite for open-camera-firmware
 *
 * Usage:
 *   node lumix-upd-toolkit/scripts/roundtrip-test.mjs [labRoot]
 *
 * Defaults labRoot to the parent directory of lumix-upd-toolkit/.
 * Never modifies original firmware files; all temporary outputs go to os.tmpdir().
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import * as fujifilm from '../brands/fujifilm.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TOOLKIT_DIR = path.resolve(__dirname, '..');
const CLI = path.join(TOOLKIT_DIR, 'open-camera-firmware.mjs');
const LAB_ROOT = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(TOOLKIT_DIR, '..');

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function runCli(args) {
  return execFileSync(process.execPath, [CLI, ...args], {
    cwd: LAB_ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function checkMethod4Boundaries(datPath) {
  const dat = fs.readFileSync(datPath);
  const inv = fujifilm.invert(dat);
  const streams = fujifilm.scanMethod4Streams(dat);
  if (!streams.length) throw new Error('No Method-4 streams found');
  for (let i = 0; i < streams.length; i++) {
    const st = streams[i];
    const buf = inv.subarray(st.offset, st.offset + st.compression.packedSize);
    const packed = buf.readUInt32LE(4);
    const pages = buf.readUInt32LE(8);
    let pos = 20, crosses = 0, exact = 0;
    while (pos < packed) {
      const sp = Math.floor(pos / 0x4000);
      const cmd = buf[pos++];
      if (cmd < 0x80) pos += cmd;
      else pos++;
      if (Math.floor((pos - 1) / 0x4000) !== sp) crosses++;
      if (pos % 0x4000 === 0) exact++;
    }
    if (crosses !== 0 || exact !== pages - 1) {
      throw new Error(`stream_${i} boundary violation: exact=${exact}/${pages - 1}, crosses=${crosses}`);
    }
  }
  return streams.length;
}

const CASES = [
  {
    name: 'Lumix encMode=1 (DMC-TZ6)',
    file: 'brands/lumix/tz6/TZ6__120.bin',
    mode: 'decrypt-encrypt',
  },
  {
    name: 'Lumix encMode=2 (DMC-GH2)',
    file: 'brands/lumix/gh2/GH2__V11.bin',
    mode: 'decrypt-encrypt',
  },
  {
    name: 'Lumix encMode=3 (DMC-GM1, key)',
    file: 'brands/lumix/gm1/GM1__V11.bin',
    mode: 'info-only',
  },
  {
    name: 'Lumix encMode=3 (DMC-G80, MC361 key)',
    file: 'brands/lumix/g80/G80__V16.bin',
    mode: 'info-only',
  },
  {
    name: 'Leica (D-LUX 4)',
    file: 'brands/leica/dlux4/DLX4_220.bin',
    mode: 'decrypt-encrypt',
  },
  {
    name: 'Fujifilm Type 4 (X-T2)',
    file: 'brands/fujifilm/repos/fujifilm-x-t2-firmware-tools/FWUP0010.DAT',
    mode: 'fuji-m4',
  },
  {
    name: 'Fujifilm Type 6 non-XP5 (X-H1)',
    file: 'brands/fujifilm/repos/fujifilm-x-h1-firmware-tools/FWUP0015.DAT',
    mode: 'fuji-t6',
  },
  {
    name: 'Fujifilm Type 6 XP5 (X-T3)',
    file: 'brands/fujifilm/repos/fujifilm-x-t3-firmware-tools/FWUP0019.DAT',
    mode: 'fuji-t6',
  },
  {
    name: 'Fujifilm LENGTH= (X-A3)',
    file: 'brands/fujifilm/repos/fujifilm-x-a3-firmware-tools/FWUP0011.DAT',
    mode: 'info-only',
  },
  {
    name: 'Nikon 1 (AW1)',
    file: 'brands/nikon/nikon-1-aw1-firmware-tools/AW1_0111.bin',
    mode: 'nikon-unpack-repack',
  },
  {
    name: 'Nikon Gen 2 (D5600)',
    file: 'brands/nikon/nikon-d5600-firmware-tools/D5600_0120.bin',
    mode: 'nikon-gen2-roundtrip',
    key: '6fa0738be53a7de7',
  },
  {
    name: 'Canon EOS .FIR (550D v1.0.9)',
    file: 'brands/canon/550d/e8kr7109.fir',
    mode: 'info-only',
  },
  {
    name: 'Canon EOS .FIR (550D v1.1.0)',
    file: 'brands/canon/550d/e8kr7110.FIR',
    mode: 'info-only',
  },
  {
    name: 'Canon EOS .FIR (6D v1.1.6)',
    file: 'brands/canon/6d/6D000116.FIR',
    mode: 'info-only',
  },
];

const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ocf_roundtrip_'));
let passed = 0;
let failed = 0;
let skipped = 0;

console.log(`=== open-camera-firmware round-trip suite (${CASES.length} cases) ===\n`);

try {
  for (const tc of CASES) {
    const abs = path.join(LAB_ROOT, tc.file);
    if (!fs.existsSync(abs)) {
      console.log(`[SKIP] ${tc.name} (missing ${tc.file})`);
      skipped++;
      continue;
    }
    const caseDir = path.join(tmpRoot, tc.name.replace(/[^a-z0-9]+/gi, '_'));
    fs.mkdirSync(caseDir, { recursive: true });
    const t0 = Date.now();
    try {
      if (tc.mode === 'info-only') {
        runCli(['info', abs]);
      } else if (tc.mode === 'decrypt-encrypt') {
        const origHash = sha256(abs);
        const dec = path.join(caseDir, 'dec.bin');
        const re = path.join(caseDir, 're.bin');
        runCli(['decrypt', abs, dec]);
        runCli(['encrypt', dec, re]);
        const reHash = sha256(re);
        if (origHash !== reHash) {
          throw new Error(`SHA-256 mismatch: orig=${origHash.slice(0, 12)} re=${reHash.slice(0, 12)}`);
        }
      } else if (tc.mode === 'fuji-m4') {
        runCli(['info', abs]);
        const count = checkMethod4Boundaries(abs);
        if (count < 1) throw new Error('Expected >= 1 Method-4 stream');
      } else if (tc.mode === 'fuji-t6') {
        runCli(['verify', abs]);
        const sums = fujifilm.computeType6Sums(fs.readFileSync(abs));
        if (!sums.every(s => s.matches)) throw new Error('Type-6 sum mismatch');
        checkMethod4Boundaries(abs);
      } else if (tc.mode === 'nikon-unpack-repack') {
        const origHash = sha256(abs);
        const unp = path.join(caseDir, 'unp');
        const re = path.join(caseDir, 're.bin');
        runCli(['unpack', abs, unp]);
        runCli(['repack', '--brand', 'nikon', unp, re]);
        const reHash = sha256(re);
        if (origHash !== reHash) {
          throw new Error(`SHA-256 mismatch: orig=${origHash.slice(0, 12)} re=${reHash.slice(0, 12)}`);
        }
      } else if (tc.mode === 'nikon-gen2-roundtrip') {
        const origHash = sha256(abs);
        const dec = path.join(caseDir, 'dec.bin');
        const re = path.join(caseDir, 're.bin');
        runCli(['decrypt', abs, dec]);
        runCli(['encrypt', '--brand', 'nikon', dec, re, '--key', tc.key]);
        const reHash = sha256(re);
        if (origHash !== reHash) {
          throw new Error(`SHA-256 mismatch: orig=${origHash.slice(0, 12)} re=${reHash.slice(0, 12)}`);
        }
      }
      const ms = Date.now() - t0;
      console.log(`[PASS] ${tc.name} (${ms} ms)`);
      passed++;
    } catch (err) {
      const ms = Date.now() - t0;
      console.log(`[FAIL] ${tc.name} (${ms} ms): ${err.message.split('\n')[0]}`);
      failed++;
    } finally {
      fs.rmSync(caseDir, { recursive: true, force: true });
    }
  }
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}

console.log(`\nSummary: ${passed} passed, ${failed} failed, ${skipped} skipped.`);
process.exit(failed > 0 ? 1 : 0);
