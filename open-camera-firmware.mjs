#!/usr/bin/env node
/**
 * open-camera-firmware.mjs — Multi-Brand Open Camera Firmware Toolkit
 *
 * Modular zero-dependency CLI supporting:
 *   - Panasonic Lumix (brands/lumix.mjs)  : UPD Mode 1/2/3 + Legacy M4/3
 *   - Leica           (brands/leica.mjs)  : Panasonic-OEM Leica UPD (D-LUX, V-LUX, C-LUX)
 *   - Fujifilm        (brands/fujifilm.mjs): .DAT Type 4/5/6/8 (XOR 0xFF, LZSS Method-4, Type-6 ~sum)
 *   - Nikon           (brands/nikon.mjs)   : DSLR Gen 1/2 + Nikon 1
 *   - Canon           (brands/canon.mjs)   : EOS .FIR (Read-Only info/unpack, ~sum32 verification)
 */

import fs from 'node:fs';
import { getFlag } from './lib/utils.mjs';
import * as lumix from './brands/lumix.mjs';
import * as leica from './brands/leica.mjs';
import * as fujifilm from './brands/fujifilm.mjs';
import * as nikon from './brands/nikon.mjs';
import * as canon from './brands/canon.mjs';

const BRANDS = { lumix, leica, fujifilm, nikon, canon };
// Detection order: Canon & Leica before Lumix (Canon checks strict EOS .FIR header, Leica uses UPD\0 with Leica model IDs)
const DETECT_ORDER = [canon, leica, lumix, fujifilm, nikon];

function detectBrand(filePath, explicitBrand) {
  if (explicitBrand) {
    const mod = BRANDS[explicitBrand.toLowerCase()];
    if (!mod) {
      throw new Error(`Unknown brand "${explicitBrand}". Available: ${Object.keys(BRANDS).join(', ')}`);
    }
    return mod;
  }
  if (!filePath || !fs.existsSync(filePath)) {
    return lumix;
  }
  const fd = fs.openSync(filePath, 'r');
  try {
    const head = Buffer.alloc(0x300);
    const bytesRead = fs.readSync(fd, head, 0, head.length, 0);
    const slice = head.subarray(0, bytesRead);
    for (const mod of DETECT_ORDER) {
      if (mod.detect(slice)) return mod;
    }
  } finally {
    fs.closeSync(fd);
  }
  return lumix;
}

export function main(argv = process.argv) {
  const posArgs = [];
  for (let i = 2; i < argv.length; i++) {
    if (['--key', '--version', '--rev', '--brand'].includes(argv[i])) {
      i++;
      continue;
    }
    posArgs.push(argv[i]);
  }
  const [cmd, a1, a2, a3] = posArgs;
  if (!cmd || cmd === '--help' || cmd === '-h') {
    console.log('Usage: node open-camera-firmware.mjs <command> [args...] [--brand lumix|leica|fujifilm|nikon|canon] [--version X.YY] [--rev <num|0xHex>] [--key <hex>]');
    console.log('');
    console.log('Commands:');
    console.log('  Lumix / Leica : info, decrypt, encrypt, unpack, repack, wrap-elf, scan');
    console.log('  Fujifilm      : info, decrypt, unpack, verify, reseal');
    console.log('  Nikon         : info, decrypt, encrypt, unpack, repack, wrap-elf');
    console.log('                  Gen 2 decrypt/encrypt round-trip the container. K8 comes from keys.json; --key <16-hex> overrides it.');
    console.log('  Canon         : info, unpack, decrypt (Read-Only EOS .FIR; decrypt only on publicly documented v4-XOR updaters)');
    process.exit(0);
  }

  const explicitBrand = getFlag(argv, '--brand');
  // wrap-elf operates on raw MN103S program.bin (no UPD/DAT header), default to lumix
  const targetBrand = cmd === 'wrap-elf' && !explicitBrand
    ? lumix
    : detectBrand(a1, explicitBrand);

  const explicitKeyHex = getFlag(argv, '--key');
  const opts = {
    explicitKeyHex,
    keyHex: explicitKeyHex || undefined,
    version: getFlag(argv, '--version'),
    rev: getFlag(argv, '--rev'),
  };

  targetBrand.run(cmd, [a1, a2, a3], opts);
}

const isDirectRun = process.argv[1] && (
  process.argv[1].endsWith('open-camera-firmware.mjs') ||
  process.argv[1].endsWith('open-camera-firmware')
);
if (isDirectRun) {
  main(process.argv);
}
