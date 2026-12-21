import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as lumix from './lumix.mjs';
import { crc32U32 } from '../lib/utils.mjs';

export const brand = 'leica';

// Panasonic-OEM Leica compact/bridge models sharing the Venus Engine UPD format
export const LEICA_MODEL_PATTERNS = [
  /^D-?LUX/i,
  /^V-?LUX/i,
  /^C-?LUX/i,
  /^DIGILUX/i,
  /^LEICA/i,
];

export function isLeicaModelId(modelId) {
  return LEICA_MODEL_PATTERNS.some(re => re.test(modelId));
}

export function isQufBuffer(buf) {
  return buf.length >= 4 &&
    (buf[0] ^ 0xff) === 0x55 &&
    (buf[1] ^ 0xff) === 0x50 &&
    (buf[2] ^ 0xff) === 0x44 &&
    (buf[3] ^ 0xff) === 0x00;
}

function xorFf(buf) {
  const out = Buffer.allocUnsafe(buf.length);
  for (let i = 0; i < buf.length; i++) out[i] = buf[i] ^ 0xff;
  return out;
}

export function parseQuf(rawBuf) {
  if (!isQufBuffer(rawBuf)) {
    throw new Error('Not a valid .quf (XOR 0xFF UPD\\x00) file');
  }
  const dec = xorFf(rawBuf);
  const modelId = dec.subarray(0x000c, 0x001c).toString('ascii').replace(/\0.*$/, '');
  const payloadOff = dec.readUInt32LE(0x0038);
  const payloadSize = dec.readUInt32LE(0x003c);
  const expectedCrc32 = dec.readUInt32LE(0x0040);
  const payload = dec.subarray(payloadOff, payloadOff + payloadSize);
  const actualCrc32 = crc32U32(payload);

  const vendor = dec.subarray(0x0200, 0x0220).toString('ascii').replace(/\0.*$/, '');
  const baseOff = dec.readUInt32LE(0x02e0);
  const totalSize = dec.readUInt32LE(0x02e4);
  const partCount = dec.readUInt32LE(0x02e8);

  const partitions = [];
  for (let i = 0; i < partCount; i++) {
    const off = 0x02ec + i * 0x5c;
    if (off + 0x5c > dec.length) break;
    const name = dec.subarray(off, off + 12).toString('ascii').replace(/\0.*$/, '');
    const pOffset = dec.readUInt32LE(off + 0x0c);
    const pSize = dec.readUInt32LE(off + 0x10);
    const flashAddr = dec.readUInt32LE(off + 0x14);
    const flags = dec.readUInt32LE(off + 0x18);
    const expectedSha256 = dec.subarray(off + 0x1c, off + 0x3c).toString('hex');
    const slice = dec.subarray(pOffset, pOffset + pSize);
    const actualSha256 = crypto.createHash('sha256').update(slice).digest('hex');
    partitions.push({
      index: i,
      name,
      offset: pOffset,
      size: pSize,
      flashAddr,
      flags,
      expectedSha256,
      sha256Match: actualSha256 === expectedSha256,
    });
  }

  return {
    dec,
    modelId,
    vendor,
    payloadOff,
    payloadSize,
    expectedCrc32,
    actualCrc32,
    crcMatch: expectedCrc32 === actualCrc32,
    baseOff,
    totalSize,
    partitions,
  };
}

function runQuf(cmd, args) {
  const filePath = args[0];
  if (!filePath || !fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    process.exit(1);
  }
  const rawBuf = fs.readFileSync(filePath);
  const quf = parseQuf(rawBuf);

  if (cmd === 'info') {
    console.log('=== LEICA .QUF (XOR 0xFF PANASONIC-OEM UPD) INSPECTOR ===');
    console.log(`File:         ${filePath} (${rawBuf.length.toLocaleString()} bytes)`);
    console.log(`Model ID:     ${quf.modelId} (vendor: "${quf.vendor}")`);
    console.log(`Payload:      offset=0x${quf.payloadOff.toString(16)}, size=0x${quf.payloadSize.toString(16)} (${quf.payloadSize.toLocaleString()} bytes)`);
    console.log(`CRC32:        0x${quf.actualCrc32.toString(16).padStart(8, '0')} (expected 0x${quf.expectedCrc32.toString(16).padStart(8, '0')}) [${quf.crcMatch ? 'OK' : 'MISMATCH'}]`);
    console.log(`Partitions:   ${quf.partitions.length} (baseOff=0x${quf.baseOff.toString(16)}, totalSize=0x${quf.totalSize.toString(16)})`);
    console.log('');
    console.log('  #  Name          Offset      Size        FlashAddr   Flags  SHA-256');
    console.log('  -- ------------  ----------  ----------  ----------  -----  -------');
    for (const p of quf.partitions) {
      const idx = String(p.index).padStart(2);
      const name = p.name.padEnd(12);
      const off = `0x${p.offset.toString(16).padStart(8, '0')}`;
      const sz = `0x${p.size.toString(16).padStart(8, '0')}`;
      const fa = `0x${p.flashAddr.toString(16).padStart(8, '0')}`;
      const fl = `0x${p.flags.toString(16).padStart(2, '0')} `;
      const st = p.sha256Match ? 'PLAIN/OK' : 'ENCRYPTED';
      console.log(`  ${idx} ${name}  ${off}  ${sz}  ${fa}  ${fl}  ${st}`);
    }
    return;
  }

  if (cmd === 'unpack') {
    const outDir = args[1] || `${filePath}_unpacked`;
    fs.mkdirSync(outDir, { recursive: true });
    for (const p of quf.partitions) {
      const fname = `${String(p.index).padStart(2, '0')}_${p.name}.bin`;
      fs.writeFileSync(path.join(outDir, fname), quf.dec.subarray(p.offset, p.offset + p.size));
    }
    fs.writeFileSync(
      path.join(outDir, 'metadata.json'),
      JSON.stringify({
        format: 'leica-quf-xor-ff',
        modelId: quf.modelId,
        vendor: quf.vendor,
        crcMatch: quf.crcMatch,
        partitions: quf.partitions,
      }, null, 2)
    );
    console.log(`Unpacked ${quf.partitions.length} raw partitions to ${outDir}`);
    return;
  }

  console.error(`Command '${cmd}' is not supported for .quf files (only 'info' and 'unpack' are supported; partitions are encrypted).`);
  process.exit(1);
}

export function detect(buf) {
  if (isQufBuffer(buf)) return true;
  if (!lumix.isUpdBuffer(buf)) return false;
  try {
    const info = lumix.parseUpdHeader(buf);
    return isLeicaModelId(info.modelId);
  } catch {
    return false;
  }
}

export function run(cmd, args, opts = {}) {
  const filePath = args[0];
  if (filePath && fs.existsSync(filePath)) {
    const fd = fs.openSync(filePath, 'r');
    const head = Buffer.alloc(4);
    fs.readSync(fd, head, 0, 4, 0);
    fs.closeSync(fd);
    if (isQufBuffer(head)) {
      return runQuf(cmd, args);
    }
  }
  return lumix.run(cmd, args, {
    ...opts,
    infoBanner: 'LEICA (PANASONIC OEM) UPD INSPECTOR',
    scanPrefix: 'LEICA',
  });
}
