/**
 * brands/canon.mjs — Canon EOS .FIR Firmware Module (Read-Only Inspector & Unpacker)
 *
 * Verified against official Canon EOS 550D / Rebel T2i / Kiss X4 firmwares:
 *   - e8kr7109.fir (v1.0.9, 9,538,556 bytes, SHA-256 70b2ba54...)
 *   - e8kr7110.FIR (v1.1.0, 9,538,556 bytes, SHA-256 48f63b3a...)
 *
 * Container layout (DIGIC III/IV/V+ 0x120-byte Flash Header):
 *   0x000  u32 LE  Model ID (0x8000xxxx)
 *   0x010  char[]  Firmware version ASCII (null-terminated)
 *   0x020  u32 LE  Global checksum (~sum32 of all bytes excluding 0x020..0x023)
 *   0x024  u32 LE  Updater header offset (0x0b0)
 *   0x028  u32 LE  Flasher payload offset (0x120)
 *   0x030  u32 LE  Firmware data offset (end of flasher section)
 *   0x038  u32 LE  Total file size
 *   0x040  u32 LE  Inner data checksum / seed
 *   0x064  u32 LE  Firmware data size (offset@0x30 + size@0x64 === total@0x38)
 *   0x068  20B     Flasher HMAC-SHA1
 *   0x088  20B     Firmware HMAC-SHA1
 *   0x0b0  u32 LE  Updater 1 size (flasherEnd - flasherOff)
 *   0x0b4  u32 LE  Updater 1 size - 4
 *   0x0bc  u32 LE  Crypto IV / seed
 */

import fs from 'node:fs';
import path from 'node:path';
import { sha256Hex, hex } from '../lib/utils.mjs';

export const brand = 'canon';

const KNOWN_MODELS = {
  0x80000218: 'EOS 5D Mark II',
  0x80000250: 'EOS 7D',
  0x80000270: 'EOS 550D / Rebel T2i / Kiss X4',
  0x80000285: 'EOS 5D Mark III',
  0x80000287: 'EOS 60D',
  0x80000301: 'EOS 650D / Rebel T4i / Kiss X6i',
  0x80000302: 'EOS 6D',
  0x80000325: 'EOS 70D',
  0x80000326: 'EOS 700D / Rebel T5i / Kiss X7i',
};

export function detect(head) {
  if (head.length < 0x120) return false;
  const modelId = head.readUInt32LE(0x00);
  if (((modelId & 0xffff0000) >>> 0) !== 0x80000000) return false;
  const updaterOff = head.readUInt32LE(0x24);
  const flasherOff = head.readUInt32LE(0x28);
  const totalSize = head.readUInt32LE(0x38);
  const fwDataOff = head.readUInt32LE(0x30);
  const fwDataSize = head.readUInt32LE(0x64);
  return (
    updaterOff === 0xb0 &&
    flasherOff === 0x120 &&
    totalSize >= 0x120 &&
    fwDataOff + fwDataSize === totalSize
  );
}

export function computeGlobalChecksum(buf) {
  let sum = 0;
  for (let i = 0; i < buf.length; i++) {
    if (i >= 0x20 && i < 0x24) continue;
    sum = (sum + buf[i]) >>> 0;
  }
  return (~sum) >>> 0;
}

export function parseHeader(buf) {
  if (buf.length < 0x120) {
    throw new Error('File too small for Canon .FIR header (< 0x120 bytes).');
  }
  const modelId = buf.readUInt32LE(0x00);
  const versionRaw = buf.subarray(0x10, 0x20);
  const nul = versionRaw.indexOf(0);
  const version = versionRaw.subarray(0, nul >= 0 ? nul : versionRaw.length).toString('ascii').trim();
  const storedChecksum = buf.readUInt32LE(0x20);
  const updaterOff = buf.readUInt32LE(0x24);
  const flasherOff = buf.readUInt32LE(0x28);
  const fwDataOff = buf.readUInt32LE(0x30);
  const totalSize = buf.readUInt32LE(0x38);
  const innerChecksum = buf.readUInt32LE(0x40);
  const fwDataSize = buf.readUInt32LE(0x64);
  const flasherHmac = buf.subarray(0x68, 0x7c).toString('hex');
  const fwHmac = buf.subarray(0x88, 0x9c).toString('hex');
  const updaterSize = buf.readUInt32LE(0xb0);
  const updaterSizeMinus4 = buf.readUInt32LE(0xb4);
  const cryptoIv = buf.readUInt32LE(0xbc);

  return {
    modelId,
    modelName: KNOWN_MODELS[modelId] || 'Unknown Canon EOS',
    version,
    storedChecksum,
    updaterOff,
    flasherOff,
    fwDataOff,
    fwDataSize,
    totalSize,
    innerChecksum,
    flasherHmac,
    fwHmac,
    updaterSize,
    updaterSizeMinus4,
    cryptoIv,
  };
}

export function cmdInfo(filePath) {
  const buf = fs.readFileSync(filePath);
  const hdr = parseHeader(buf);
  const calcChecksum = computeGlobalChecksum(buf);
  const csumOk = calcChecksum === hdr.storedChecksum;
  const sizeOk = hdr.totalSize === buf.length && (hdr.fwDataOff + hdr.fwDataSize) === buf.length;

  console.log('=== CANON EOS .FIR FIRMWARE INSPECTOR ===');
  console.log(`File                  : ${path.resolve(filePath)} (${buf.length} bytes / ${hex(buf.length)})`);
  console.log(`Model ID              : ${hex(hdr.modelId)} (${hdr.modelName})`);
  console.log(`Version               : ${hdr.version}`);
  console.log(`SHA-256 (file)        : ${sha256Hex(buf)}`);
  console.log(`Global Checksum @0x20 : stored=${hex(hdr.storedChecksum)}  calc=${hex(calcChecksum)}  [${csumOk ? 'MATCH' : 'MISMATCH'}]`);
  console.log(`Declared Size @0x38   : ${hdr.totalSize} bytes  [${sizeOk ? 'OK' : 'MISMATCH'}]`);
  console.log(`Flasher Section       : offset=${hex(hdr.flasherOff)}  size=${hex(hdr.fwDataOff - hdr.flasherOff)} (${hdr.fwDataOff - hdr.flasherOff} bytes)`);
  console.log(`Firmware Data Section : offset=${hex(hdr.fwDataOff)}  size=${hex(hdr.fwDataSize)} (${hdr.fwDataSize} bytes)`);
  console.log(`HMAC-SHA1 (flasher)   : ${hdr.flasherHmac}`);
  console.log(`HMAC-SHA1 (firmware)  : ${hdr.fwHmac}`);
  console.log(`Updater IV @0xbc      : ${hex(hdr.cryptoIv)}`);
  console.log('Support Status        : READ-ONLY (DIGIC .FIR info/unpack supported — payload decryption & CFW not included)');
}

export function cmdUnpack(inPath, outDir) {
  const buf = fs.readFileSync(inPath);
  const hdr = parseHeader(buf);
  fs.mkdirSync(outDir, { recursive: true });

  const headerFile = 'header_0x000.bin';
  const flasherFile = 'flasher_1.enc';
  const fwFile = 'firmware_data.enc';

  fs.writeFileSync(path.join(outDir, headerFile), buf.subarray(0, hdr.flasherOff));
  fs.writeFileSync(path.join(outDir, flasherFile), buf.subarray(hdr.flasherOff, hdr.fwDataOff));
  fs.writeFileSync(path.join(outDir, fwFile), buf.subarray(hdr.fwDataOff, hdr.fwDataOff + hdr.fwDataSize));

  const calcChecksum = computeGlobalChecksum(buf);
  const manifest = {
    source: path.basename(inPath),
    sha256: sha256Hex(buf),
    modelIdHex: hex(hdr.modelId),
    modelName: hdr.modelName,
    version: hdr.version,
    checksumMatch: calcChecksum === hdr.storedChecksum,
    sections: [
      { name: headerFile, offset: 0, size: hdr.flasherOff },
      { name: flasherFile, offset: hdr.flasherOff, size: hdr.fwDataOff - hdr.flasherOff },
      { name: fwFile, offset: hdr.fwDataOff, size: hdr.fwDataSize },
    ],
  };
  fs.writeFileSync(path.join(outDir, 'canon_manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(`Unpacked 3 raw Canon .FIR sections to: ${path.resolve(outDir)}`);
}

export function run(cmd, [a1, a2]) {
  if (cmd === 'info') cmdInfo(a1);
  else if (cmd === 'unpack') cmdUnpack(a1, a2 || 'canon_unpacked');
  else {
    throw new Error(`Unknown Canon command: ${cmd}. Supported: info, unpack`);
  }
}
