import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { sha256Hex, md5Buf, md5Hex, crc32U32, shannonEntropy, lookupCatalogKey } from '../lib/utils.mjs';

export const brand = 'lumix';

export const DEFAULT_KEY_HEX = '0c9ef8efe6cd114f1f441e3e6735c285';

export function resolveEnc2Key(modelId, explicitKeyHex) {
  if (explicitKeyHex && explicitKeyHex !== DEFAULT_KEY_HEX) {
    return Buffer.from(explicitKeyHex.replace(/^0x/i, '').trim(), 'hex');
  }
  const keyHex = lookupCatalogKey('lumix', 'encMode2', modelId);
  if (!keyHex) {
    throw new Error(`No encMode=2 AES-128 key for model "${modelId}" in keys.json. Supply --key <32-hex>.`);
  }
  return Buffer.from(keyHex, 'hex');
}

// Reduced-round AES-128-CBC (5 rounds) for encMode=3 partition decryption (user-supplied --key)
const AES_SBOX = Uint8Array.from([
  0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,
  0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,
  0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,
  0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,
  0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,
  0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,
  0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,
  0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,
  0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,
  0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,
  0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,
  0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,
  0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,
  0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,
  0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,
  0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16,
]);

const AES_INV_SBOX = new Uint8Array(256);
for (let i = 0; i < 256; i++) AES_INV_SBOX[AES_SBOX[i]] = i;

const AES_RCON = Uint8Array.from([0x00, 0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x1b, 0x36]);

function buildGfMulTable(factor) {
  const tbl = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    let a = i, b = factor, p = 0;
    for (let k = 0; k < 8; k++) {
      if (b & 1) p ^= a;
      a = ((a << 1) ^ ((a & 0x80) ? 0x1b : 0)) & 0xff;
      b >>= 1;
    }
    tbl[i] = p;
  }
  return tbl;
}

const GF9  = buildGfMulTable(9);
const GF11 = buildGfMulTable(11);
const GF13 = buildGfMulTable(13);
const GF14 = buildGfMulTable(14);

function aesExpandKey(keyBuf, rounds) {
  const rk = new Uint8Array((rounds + 1) * 16);
  rk.set(keyBuf.subarray(0, 16), 0);
  for (let r = 1; r <= rounds; r++) {
    const prev = (r - 1) * 16;
    const cur = r * 16;
    rk[cur + 0] = rk[prev + 0] ^ AES_SBOX[rk[prev + 13]] ^ AES_RCON[r];
    rk[cur + 1] = rk[prev + 1] ^ AES_SBOX[rk[prev + 14]];
    rk[cur + 2] = rk[prev + 2] ^ AES_SBOX[rk[prev + 15]];
    rk[cur + 3] = rk[prev + 3] ^ AES_SBOX[rk[prev + 12]];
    for (let i = 4; i < 16; i++) {
      rk[cur + i] = rk[prev + i] ^ rk[cur + i - 4];
    }
  }
  return rk;
}

export function aes128CbcDecryptReduced(ciphertext, keyBuf, ivBuf, rounds = 5) {
  if (ciphertext.length % 16 !== 0) {
    throw new Error(`encMode=3 ciphertext length (${ciphertext.length}) is not a multiple of 16.`);
  }
  const rk = aesExpandKey(keyBuf, rounds);
  const out = Buffer.allocUnsafe(ciphertext.length);
  let p0 = ivBuf[0],  p1 = ivBuf[1],  p2 = ivBuf[2],  p3 = ivBuf[3];
  let p4 = ivBuf[4],  p5 = ivBuf[5],  p6 = ivBuf[6],  p7 = ivBuf[7];
  let p8 = ivBuf[8],  p9 = ivBuf[9],  p10 = ivBuf[10], p11 = ivBuf[11];
  let p12 = ivBuf[12], p13 = ivBuf[13], p14 = ivBuf[14], p15 = ivBuf[15];
  const rLast = rounds * 16;

  for (let off = 0; off < ciphertext.length; off += 16) {
    const c0 = ciphertext[off + 0],  c1 = ciphertext[off + 1],  c2 = ciphertext[off + 2],  c3 = ciphertext[off + 3];
    const c4 = ciphertext[off + 4],  c5 = ciphertext[off + 5],  c6 = ciphertext[off + 6],  c7 = ciphertext[off + 7];
    const c8 = ciphertext[off + 8],  c9 = ciphertext[off + 9],  c10 = ciphertext[off + 10], c11 = ciphertext[off + 11];
    const c12 = ciphertext[off + 12], c13 = ciphertext[off + 13], c14 = ciphertext[off + 14], c15 = ciphertext[off + 15];

    let s0 = c0 ^ rk[rLast + 0],   s1 = c1 ^ rk[rLast + 1],   s2 = c2 ^ rk[rLast + 2],   s3 = c3 ^ rk[rLast + 3];
    let s4 = c4 ^ rk[rLast + 4],   s5 = c5 ^ rk[rLast + 5],   s6 = c6 ^ rk[rLast + 6],   s7 = c7 ^ rk[rLast + 7];
    let s8 = c8 ^ rk[rLast + 8],   s9 = c9 ^ rk[rLast + 9],   s10 = c10 ^ rk[rLast + 10], s11 = c11 ^ rk[rLast + 11];
    let s12 = c12 ^ rk[rLast + 12], s13 = c13 ^ rk[rLast + 13], s14 = c14 ^ rk[rLast + 14], s15 = c15 ^ rk[rLast + 15];

    for (let r = rounds - 1; r >= 0; r--) {
      const k = r * 16;
      const t0  = AES_INV_SBOX[s0]  ^ rk[k + 0],  t1  = AES_INV_SBOX[s13] ^ rk[k + 1],  t2  = AES_INV_SBOX[s10] ^ rk[k + 2],  t3  = AES_INV_SBOX[s7]  ^ rk[k + 3];
      const t4  = AES_INV_SBOX[s4]  ^ rk[k + 4],  t5  = AES_INV_SBOX[s1]  ^ rk[k + 5],  t6  = AES_INV_SBOX[s14] ^ rk[k + 6],  t7  = AES_INV_SBOX[s11] ^ rk[k + 7];
      const t8  = AES_INV_SBOX[s8]  ^ rk[k + 8],  t9  = AES_INV_SBOX[s5]  ^ rk[k + 9],  t10 = AES_INV_SBOX[s2]  ^ rk[k + 10], t11 = AES_INV_SBOX[s15] ^ rk[k + 11];
      const t12 = AES_INV_SBOX[s12] ^ rk[k + 12], t13 = AES_INV_SBOX[s9]  ^ rk[k + 13], t14 = AES_INV_SBOX[s6]  ^ rk[k + 14], t15 = AES_INV_SBOX[s3]  ^ rk[k + 15];

      if (r > 0) {
        s0  = GF14[t0]  ^ GF11[t1]  ^ GF13[t2]  ^ GF9[t3];
        s1  = GF9[t0]   ^ GF14[t1]  ^ GF11[t2]  ^ GF13[t3];
        s2  = GF13[t0]  ^ GF9[t1]   ^ GF14[t2]  ^ GF11[t3];
        s3  = GF11[t0]  ^ GF13[t1]  ^ GF9[t2]   ^ GF14[t3];

        s4  = GF14[t4]  ^ GF11[t5]  ^ GF13[t6]  ^ GF9[t7];
        s5  = GF9[t4]   ^ GF14[t5]  ^ GF11[t6]  ^ GF13[t7];
        s6  = GF13[t4]  ^ GF9[t5]   ^ GF14[t6]  ^ GF11[t7];
        s7  = GF11[t4]  ^ GF13[t5]  ^ GF9[t6]   ^ GF14[t7];

        s8  = GF14[t8]  ^ GF11[t9]  ^ GF13[t10] ^ GF9[t11];
        s9  = GF9[t8]   ^ GF14[t9]  ^ GF11[t10] ^ GF13[t11];
        s10 = GF13[t8]  ^ GF9[t9]   ^ GF14[t10] ^ GF11[t11];
        s11 = GF11[t8]  ^ GF13[t9]  ^ GF9[t10]  ^ GF14[t11];

        s12 = GF14[t12] ^ GF11[t13] ^ GF13[t14] ^ GF9[t15];
        s13 = GF9[t12]  ^ GF14[t13] ^ GF11[t14] ^ GF13[t15];
        s14 = GF13[t12] ^ GF9[t13]  ^ GF14[t14] ^ GF11[t15];
        s15 = GF11[t12] ^ GF13[t13] ^ GF9[t14]  ^ GF14[t15];
      } else {
        s0 = t0; s1 = t1; s2 = t2; s3 = t3;
        s4 = t4; s5 = t5; s6 = t6; s7 = t7;
        s8 = t8; s9 = t9; s10 = t10; s11 = t11;
        s12 = t12; s13 = t13; s14 = t14; s15 = t15;
      }
    }

    out[off + 0] = s0 ^ p0;   out[off + 1] = s1 ^ p1;   out[off + 2] = s2 ^ p2;   out[off + 3] = s3 ^ p3;
    out[off + 4] = s4 ^ p4;   out[off + 5] = s5 ^ p5;   out[off + 6] = s6 ^ p6;   out[off + 7] = s7 ^ p7;
    out[off + 8] = s8 ^ p8;   out[off + 9] = s9 ^ p9;   out[off + 10] = s10 ^ p10; out[off + 11] = s11 ^ p11;
    out[off + 12] = s12 ^ p12; out[off + 13] = s13 ^ p13; out[off + 14] = s14 ^ p14; out[off + 15] = s15 ^ p15;

    p0 = c0; p1 = c1; p2 = c2; p3 = c3; p4 = c4; p5 = c5; p6 = c6; p7 = c7;
    p8 = c8; p9 = c9; p10 = c10; p11 = c11; p12 = c12; p13 = c13; p14 = c14; p15 = c15;
  }
  return out;
}

export function temper(y) {
  y = y >>> 0;
  y ^= y >>> 11;
  y ^= ((y << 7) & 0x9d2c5680) >>> 0;
  y ^= ((y << 15) & 0xefc60000) >>> 0;
  y ^= y >>> 18;
  return y >>> 0;
}

export function popcnt32(x) {
  x = x >>> 0;
  x = x - ((x >>> 1) & 0x55555555);
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}

export function buildMtStream(maxWords, keyHex = DEFAULT_KEY_HEX) {
  const cleanHex = keyHex.replace(/^0x/i, '').trim();
  if (!/^[0-9a-fA-F]+$/.test(cleanHex) || cleanHex.length === 0 || (cleanHex.length % 8) !== 0) {
    throw new Error(`Invalid MT19937 key hex (must be multiple of 4 bytes): ${keyHex}`);
  }
  const keyBuf = Buffer.from(cleanHex, 'hex');
  const keyLen = keyBuf.length >>> 2;
  const initKey = new Uint32Array(keyLen);
  for (let i = 0; i < keyLen; i++) initKey[i] = keyBuf.readUInt32LE(i * 4);

  const mt = new Uint32Array(624);
  mt[0] = 19650218;
  for (let i = 1; i < 624; i++) {
    mt[i] = (Math.imul(1812433253, mt[i - 1] ^ (mt[i - 1] >>> 30)) + i) >>> 0;
  }

  let i = 1, j = 0, k = Math.max(624, keyLen);
  for (; k > 0; k--) {
    mt[i] = ((mt[i] ^ Math.imul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1664525)) + initKey[j] + j) >>> 0;
    i++; j++;
    if (i >= 624) { mt[0] = mt[623]; i = 1; }
    if (j >= keyLen) j = 0;
  }
  for (k = 623; k > 0; k--) {
    mt[i] = ((mt[i] ^ Math.imul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1566083941)) - i) >>> 0;
    i++;
    if (i >= 624) { mt[0] = mt[623]; i = 1; }
  }
  mt[0] = 0x80000000 >>> 0;

  // Initial twist (MT19937 starts with index = 624)
  for (let idx = 0; idx < 624; idx++) {
    const y = ((mt[idx] & 0x80000000) | (mt[(idx + 1) % 624] & 0x7fffffff)) >>> 0;
    mt[idx] = (mt[(idx + 397) % 624] ^ (y >>> 1) ^ ((y & 1) ? 0x9908b0df : 0)) >>> 0;
  }

  const W = new Uint32Array(maxWords);
  W.set(mt, 0);
  for (let m = 624; m < maxWords; m++) {
    const y = ((W[m - 624] & 0x80000000) | (W[m - 623] & 0x7fffffff)) >>> 0;
    W[m] = (W[m - 227] ^ (y >>> 1) ^ ((y & 1) ? 0x9908b0df : 0)) >>> 0;
  }
  return W;
}

export function isUpdBuffer(buf) {
  return buf.length >= 0x200 && buf.subarray(0x00, 0x04).toString('ascii') === 'UPD\0';
}

export function detect(buf) {
  return isUpdBuffer(buf);
}

export function parseUpdHeader(buf) {
  if (buf.length < 0x200) throw new Error('File too small (< 0x200 bytes).');
  const magic = buf.subarray(0x00, 0x04).toString('ascii');
  if (magic !== 'UPD\0') {
    throw new Error(`Invalid magic: expected "UPD\\0", got ${JSON.stringify(magic)}`);
  }
  const modelRaw = buf.subarray(0x0c, 0x1c);
  const z = modelRaw.indexOf(0);
  const fwVersionBcd = buf.readUInt16LE(0x1e);
  return {
    headerSize: buf.readUInt32LE(0x04),
    formatVerHex: '0x' + buf.readUInt32LE(0x08).toString(16).padStart(8, '0'),
    modelId: modelRaw.subarray(0, z === -1 ? 16 : z).toString('ascii'),
    buildRev: buf.readUInt16LE(0x1c),
    fwVersionBcd,
    fwVersionStr: `${(fwVersionBcd >> 8).toString(16)}.${(fwVersionBcd & 0xff).toString(16).padStart(2, '0')}`,
    hashMode: buf.readUInt32LE(0x2c),
    encMode: buf.readUInt32LE(0x34),
    payloadOffset: buf.readUInt32LE(0x38),
    payloadLength: buf.readUInt32LE(0x3c),
    md5Expected: buf.subarray(0x40, 0x50).toString('hex'),
  };
}

export function isEnc3Container(buf, info) {
  return (
    (info.encMode === 3 || (info.encMode === 0 && info.hashMode === 3)) &&
    buf.length >= info.payloadOffset + 0x100 &&
    buf.subarray(info.payloadOffset, info.payloadOffset + 9).toString('ascii') === 'panasonic' &&
    buf.subarray(info.payloadOffset + 0xa0, info.payloadOffset + 0xa4).toString('ascii') === 'UPD\0'
  );
}

export function parsePartitions(plain) {
  const info = parseUpdHeader(plain);
  if (isEnc3Container(plain, info)) {
    const count = plain.readUInt32LE(info.payloadOffset + 0xe8); // 0x2e8
    if (count === 0 || count > 64) {
      throw new Error(`Unexpected encMode=3 partition count (${count}) at 0x${(info.payloadOffset + 0xe8).toString(16)}.`);
    }
    const parts = [];
    for (let i = 0; i < count; i++) {
      const base = info.payloadOffset + 0xec + i * 0x5c; // 0x2ec + i * 92
      const nameRaw = plain.subarray(base, base + 12);
      const z = nameRaw.indexOf(0);
      const name = nameRaw.subarray(0, z === -1 ? 12 : z).toString('ascii');
      const relOff = plain.readUInt32LE(base + 12);
      const size = plain.readUInt32LE(base + 16);
      const flashAddr = plain.readUInt32LE(base + 20);
      const flags = plain.readUInt32LE(base + 24);
      const digestHex = plain.subarray(base + 28, base + 60).toString('hex');
      const ivHex = plain.subarray(base + 60, base + 76).toString('hex');
      const fileOff = info.payloadOffset + relOff;
      parts.push({ index: i, name, relOff, fileOff, size, flashAddr, flags, digestHex, ivHex, enc3: true });
    }
    return parts;
  }

  const ptBase = info.payloadOffset + 0x200; // typically 0x400
  const count = plain.readUInt32LE(ptBase);
  if (count === 0 || count > 64) {
    throw new Error(`Unexpected partition count (${count}) at 0x${ptBase.toString(16)} — is the file decrypted?`);
  }
  const parts = [];
  for (let i = 0; i < count; i++) {
    const base = ptBase + 4 + i * 24;
    const nameRaw = plain.subarray(base, base + 12);
    const z = nameRaw.indexOf(0);
    const name = nameRaw.subarray(0, z === -1 ? 12 : z).toString('ascii');
    const relOff = plain.readUInt32LE(base + 12);
    const size = plain.readUInt32LE(base + 16);
    const flashAddr = plain.readUInt32LE(base + 20);
    const fileOff = info.payloadOffset + relOff;
    parts.push({ index: i, name, relOff, fileOff, size, flashAddr });
  }
  return parts;
}

export function detectProgramVma(rawCode) {
  // MN103S / AM33 reset vector pattern: FC DD <uint32_le addr> (MOV imm32, A0)
  if (rawCode.length >= 6 && rawCode[0] === 0xfc && (rawCode[1] === 0xdd || rawCode[1] === 0xdc)) {
    const entry = rawCode.readUInt32LE(2);
    if (entry >= 0x40000000 && entry < 0x90000000) {
      return (entry & 0xffff0000) >>> 0;
    }
  }
  return 0x77900000;
}

export function cmdInfo(filePath, banner = 'PANASONIC LUMIX UNIVERSAL UPD INSPECTOR') {
  const buf = fs.readFileSync(filePath);
  const info = parseUpdHeader(buf);
  const sha256 = sha256Hex(buf);
  const payload = buf.subarray(info.payloadOffset, info.payloadOffset + info.payloadLength);
  const crc32Num = crc32U32(payload);
  const crc32 = crc32Num.toString(16).padStart(8, '0');
  const entropy = shannonEntropy(payload);
  console.log(`=== ${banner} ===`);
  console.log(`File                  : ${path.resolve(filePath)} (${buf.length} bytes / 0x${buf.length.toString(16)})`);
  console.log(`Model / Build Rev     : "${info.modelId}" (rev 0x${info.buildRev.toString(16).padStart(4, '0')})`);
  console.log(`Firmware Version BCD  : v${info.fwVersionStr} (0x${info.fwVersionBcd.toString(16).padStart(4, '0')})`);
  console.log(`Format / Enc / Hash   : ${info.formatVerHex} / encMode=${info.encMode} / hashMode=${info.hashMode}`);
  console.log(`Payload Range         : 0x${info.payloadOffset.toString(16)} .. +0x${info.payloadLength.toString(16)}`);
  if (isEnc3Container(buf, info)) {
    const hdrCrc32 = buf.readUInt32LE(0x40);
    const sigHex = buf.subarray(info.payloadOffset + 0x20, info.payloadOffset + 0x60).toString('hex');
    const parts = parsePartitions(buf);
    const encCount = parts.filter(p => p.flags === 3).length;
    const plainCount = parts.length - encCount;
    console.log(`Header CRC-32 (@0x040): 0x${hdrCrc32.toString(16).padStart(8, '0')} (${hdrCrc32 === crc32Num ? 'MATCH' : 'MISMATCH'})`);
    console.log(`SHA-256 (file)        : ${sha256}`);
    console.log(`CRC-32 (payload)      : 0x${crc32}`);
    console.log(`ECDSA P-256 (@0x220)  : ${sigHex.slice(0, 64)}... (64 bytes)`);
    console.log(`Partitions (encMode=3): ${parts.length} total (${plainCount} plain/sparse [flg=2], ${encCount} encrypted [flg=3])`);
    console.log(`Support Status        : PARTIAL (container & partition table readable/unpackable; flg=3 code partitions remain individually encrypted + ECDSA signed — NO CFW / flashing possible)`);
  } else {
    console.log(`Expected MD5 (@0x040) : ${info.md5Expected}`);
    console.log(`SHA-256 (file)        : ${sha256}`);
    console.log(`CRC-32 (payload)      : 0x${crc32}`);
    console.log(`Entropy (payload)     : ${entropy.toFixed(4)} bits/byte (${entropy > 7.9 ? 'ENCRYPTED' : 'DECRYPTED/PLAIN'})`);
  }
}

export function cmdDecrypt(inPath, outPath, keyHex = DEFAULT_KEY_HEX) {
  const enc = fs.readFileSync(inPath);
  const info = parseUpdHeader(enc);
  if (isEnc3Container(enc, info)) {
    throw new Error('encMode=3 containers encrypt partitions individually. Use: unpack <firmware.bin> [out_dir] --key <32-hex>');
  }
  const out = Buffer.from(enc);

  if (info.encMode === 2) {
    const aesKey = resolveEnc2Key(info.modelId, keyHex);
    const iv = enc.subarray(0x80, 0x90);
    const decipher = crypto.createDecipheriv('aes-128-cbc', aesKey, iv);
    decipher.setAutoPadding(false);
    const decPayload = Buffer.concat([
      decipher.update(enc.subarray(info.payloadOffset, info.payloadOffset + info.payloadLength)),
      decipher.final(),
    ]);
    decPayload.copy(out, info.payloadOffset);
  } else {
    if (info.encMode !== 1) {
      console.warn(`Warning: header encMode is ${info.encMode} (expected 1 for MT19937 or 2 for AES-128-CBC). Proceeding with MT19937...`);
    }
    const nWords = info.payloadLength >>> 2;
    const W = buildMtStream(Math.ceil(nWords * 1.6) + 1024, keyHex);

    let idx = 0;
    for (let i = 0; i < nWords; i++) {
      const off = info.payloadOffset + i * 4;
      const c = enc.readUInt32LE(off);
      const p = (c ^ temper(W[idx])) >>> 0;
      out.writeUInt32LE(p, off);
      idx += 1 + (popcnt32(p) & 1);
    }
  }

  const md5Actual = md5Hex(out.subarray(info.payloadOffset, info.payloadOffset + info.payloadLength));
  const ok = md5Actual === info.md5Expected;
  fs.writeFileSync(outPath, out);
  console.log(`Decrypted image written : ${path.resolve(outPath)}`);
  console.log(`Model / Version         : ${info.modelId} v${info.fwVersionStr} (encMode=${info.encMode})`);
  console.log(`Expected MD5 (@0x040)   : ${info.md5Expected}`);
  console.log(`Actual MD5 (plaintext)  : ${md5Actual} -> ${ok ? 'INTEGRITY 100% VERIFIED!' : 'MISMATCH!'}`);
  if (!ok) process.exit(2);
}

export function cmdEncrypt(inPlainPath, outEncPath, newVerStr, newRevStr, keyHex = DEFAULT_KEY_HEX) {
  const plain = Buffer.from(fs.readFileSync(inPlainPath));
  const info = parseUpdHeader(plain);

  let progOff = -1;
  try {
    const progPart = parsePartitions(plain).find(p => p.name === 'program');
    if (progPart) progOff = progPart.fileOff;
  } catch {}

  const oldBcd = info.fwVersionBcd;
  const oldRev = info.buildRev;
  let newBcd = oldBcd;

  if (newVerStr) {
    const [maj, min = '00'] = newVerStr.split('.');
    newBcd = ((parseInt(maj, 16) & 0xff) << 8) | (parseInt(min.padEnd(2, '0'), 16) & 0xff);
    plain.writeUInt16LE(newBcd, 0x01e);
    const innerVerOff = info.payloadOffset + 0x12; // 0x212
    if (plain.readUInt16LE(innerVerOff) === oldBcd) {
      plain.writeUInt16LE(newBcd, innerVerOff);
    }
    if (progOff !== -1 && plain.length > progOff + 0x802 && plain.readUInt16LE(progOff + 0x800) === oldBcd) {
      plain.writeUInt16LE(newBcd, progOff + 0x800);
    }
    console.log(`Version BCD updated: 0x${oldBcd.toString(16).padStart(4, '0')} -> 0x${newBcd.toString(16).padStart(4, '0')} (v${newVerStr})`);
  }

  // Build revision counter (@0x01c / @0x210 / program+0x802): camera rejects updates unless newRev > currentRev
  if (newRevStr || newVerStr) {
    const newRev = newRevStr
      ? (Number(newRevStr) & 0xffff)
      : (oldRev === oldBcd ? newBcd : ((oldRev + 1) & 0xffff));
    if (newRev !== oldRev) {
      plain.writeUInt16LE(newRev, 0x01c);
      const innerRevOff = info.payloadOffset + 0x10; // 0x210
      if (plain.readUInt16LE(innerRevOff) === oldRev) {
        plain.writeUInt16LE(newRev, innerRevOff);
      }
      if (progOff !== -1 && plain.length > progOff + 0x804 && plain.readUInt16LE(progOff + 0x802) === oldRev) {
        plain.writeUInt16LE(newRev, progOff + 0x802);
      }
      console.log(`Build Rev updated  : 0x${oldRev.toString(16).padStart(4, '0')} -> 0x${newRev.toString(16).padStart(4, '0')}`);
    }
  }

  const md5Plain = md5Buf(plain.subarray(info.payloadOffset, info.payloadOffset + info.payloadLength));
  md5Plain.copy(plain, 0x040);

  const out = Buffer.from(plain);

  if (info.encMode === 2) {
    const aesKey = resolveEnc2Key(info.modelId, keyHex);
    const iv = plain.subarray(0x80, 0x90);
    const cipher = crypto.createCipheriv('aes-128-cbc', aesKey, iv);
    cipher.setAutoPadding(false);
    const encPayload = Buffer.concat([
      cipher.update(plain.subarray(info.payloadOffset, info.payloadOffset + info.payloadLength)),
      cipher.final(),
    ]);
    encPayload.copy(out, info.payloadOffset);
  } else {
    const nWords = info.payloadLength >>> 2;
    const W = buildMtStream(Math.ceil(nWords * 1.6) + 1024, keyHex);

    let idx = 0;
    for (let i = 0; i < nWords; i++) {
      const off = info.payloadOffset + i * 4;
      const p = plain.readUInt32LE(off);
      const c = (p ^ temper(W[idx])) >>> 0;
      out.writeUInt32LE(c, off);
      idx += 1 + (popcnt32(p) & 1);
    }
  }

  fs.writeFileSync(outEncPath, out);
  const sha256 = sha256Hex(out);
  console.log(`Encrypted image written : ${path.resolve(outEncPath)}`);
  console.log(`MD5 stored (@0x040)     : ${md5Plain.toString('hex')}`);
  console.log(`SHA-256 (final)         : ${sha256}`);
}

export function cmdUnpack(inPlainPath, outDir, explicitKeyHex = null) {
  const plain = fs.readFileSync(inPlainPath);
  const parts = parsePartitions(plain);
  const isEnc3 = parts.length > 0 && parts[0].enc3 === true;
  let enc3Key = null;
  if (isEnc3) {
    let keyHex = explicitKeyHex;
    if (!keyHex) {
      const modelId = parseUpdHeader(plain).modelId;
      keyHex = lookupCatalogKey('lumix', 'encMode3', modelId);
      if (keyHex) {
        console.log(`Using catalogued encMode=3 key for ${modelId} (from keys.json).`);
      }
    }
    if (keyHex) {
      const clean = keyHex.replace(/^0x/i, '').trim();
      if (!/^[0-9a-fA-F]{32}$/.test(clean)) {
        throw new Error('encMode=3 --key must be a 16-byte (32-hex-char) AES-128 key.');
      }
      enc3Key = Buffer.from(clean, 'hex');
    }
  }

  fs.mkdirSync(outDir, { recursive: true });
  const manifest = [];
  let decOk = 0;
  let decFail = 0;

  for (const p of parts) {
    const outFile = `${String(p.index).padStart(2, '0')}_${p.name}.bin`;
    let decrypted = false;
    let sha256Verified = null;

    if (p.size > 0) {
      let data = plain.subarray(p.fileOff, p.fileOff + p.size);
      if (isEnc3 && p.flags === 3 && enc3Key) {
        const iv = Buffer.from(p.ivHex, 'hex');
        data = aes128CbcDecryptReduced(data, enc3Key, iv, 5);
        const actualSha = sha256Hex(data);
        sha256Verified = actualSha === p.digestHex;
        decrypted = true;
        if (sha256Verified) decOk++;
        else decFail++;
      }
      fs.writeFileSync(path.join(outDir, outFile), data);
    }

    const entry = {
      index: p.index,
      name: p.name,
      fileOffsetHex: '0x' + p.fileOff.toString(16),
      size: p.size,
      flashAddrHex: '0x' + p.flashAddr.toString(16).padStart(8, '0'),
      file: p.size > 0 ? outFile : null,
    };
    if (isEnc3) {
      entry.flags = p.flags;
      entry.encrypted = p.flags === 3 && !decrypted;
      entry.digestHex = p.digestHex;
      entry.ivHex = p.ivHex;
      if (decrypted) {
        entry.decrypted = true;
        entry.sha256Verified = sha256Verified;
      }
    }
    manifest.push(entry);

    let extra = '';
    if (isEnc3) {
      if (decrypted) {
        extra = `  flg=${p.flags} (DECRYPTED SHA-256 ${sha256Verified ? 'MATCH' : 'FAIL'})`;
      } else {
        extra = `  flg=${p.flags} (${p.flags === 3 ? 'ENCRYPTED' : 'PLAIN/SPARSE'})`;
      }
    }
    console.log(`  [${String(p.index).padStart(2, '0')}] ${p.name.padEnd(11)} offset=0x${p.fileOff.toString(16).padStart(7, '0')}  size=0x${p.size.toString(16).padStart(7, '0')}  flash=0x${p.flashAddr.toString(16).padStart(8, '0')}${extra}`);
  }
  fs.writeFileSync(path.join(outDir, 'partitions.json'), JSON.stringify(manifest, null, 2));
  console.log(`${parts.length} partitions extracted to: ${path.resolve(outDir)}`);
  if (isEnc3) {
    if (enc3Key) {
      console.log(`encMode=3 AES-128-CBC (5-round): ${decOk}/${decOk + decFail} encrypted partitions decrypted & SHA-256 verified (read-only — ECDSA P-256 still blocks CFW/flashing).`);
      if (decFail > 0) process.exit(2);
    } else {
      console.log('NOTE (encMode=3 PARTIAL SUPPORT): Only the container & partition table are unencrypted. Pass --key <32-hex> to decrypt flg=3 partitions (5-round AES-128-CBC); ECDSA P-256 still blocks CFW/flashing.');
    }
  }
}

export function cmdRepack(basePlainPath, partsDir, outPlainPath) {
  const out = Buffer.from(fs.readFileSync(basePlainPath));
  const parts = parsePartitions(out);
  let patched = 0;

  for (const p of parts) {
    if (p.size === 0) continue;
    const partPath = path.join(partsDir, `${String(p.index).padStart(2, '0')}_${p.name}.bin`);
    if (!fs.existsSync(partPath)) continue;
    const data = fs.readFileSync(partPath);
    if (data.length !== p.size) {
      throw new Error(`Partition ${p.name} size mismatch: expected ${p.size} bytes, got ${data.length} bytes.`);
    }
    data.copy(out, p.fileOff);
    patched++;
  }

  fs.writeFileSync(outPlainPath, out);
  console.log(`Repacked ${patched} partitions into: ${path.resolve(outPlainPath)}`);
}

export function cmdWrapElf(rawPath, outElfPath, baseArg = 'auto') {
  const rawCode = fs.readFileSync(rawPath);
  const baseAddr = (baseArg === 'auto' ? detectProgramVma(rawCode) : Number(baseArg)) >>> 0;
  const bssAddr = ((baseAddr + rawCode.length + 0xffff) & 0xffff0000) >>> 0;
  const codeOffset = 0x1000;
  const shstrtab = Buffer.from('\0.text\0.sdram_bss\0.mmio\0.shstrtab\0', 'ascii');
  const shstrOffset = codeOffset + rawCode.length;
  const shdrOffset = (shstrOffset + shstrtab.length + 3) & ~3;
  const shdrCount = 5;
  const elf = Buffer.alloc(shdrOffset + shdrCount * 40, 0);

  elf.writeUInt8(0x7f, 0); elf.write('ELF', 1, 'ascii');
  elf.writeUInt8(1, 4); elf.writeUInt8(1, 5); elf.writeUInt8(1, 6);
  elf.writeUInt16LE(2, 16);  // ET_EXEC
  elf.writeUInt16LE(89, 18); // EM_MN10300
  elf.writeUInt32LE(1, 20);
  elf.writeUInt32LE(baseAddr, 24);
  elf.writeUInt32LE(52, 28);
  elf.writeUInt32LE(shdrOffset, 32);
  elf.writeUInt16LE(52, 40);
  elf.writeUInt16LE(32, 42);
  elf.writeUInt16LE(3, 44);
  elf.writeUInt16LE(40, 46);
  elf.writeUInt16LE(shdrCount, 48);
  elf.writeUInt16LE(4, 50);

  const phdrs = [
    [1, codeOffset, baseAddr, baseAddr, rawCode.length, rawCode.length, 5, 0x1000],
    [1, 0, bssAddr, bssAddr, 0, 0x00400000, 6, 0x1000],
    [1, 0, 0x9c000000, 0x9c000000, 0, 0x00100000, 6, 0x1000],
  ];
  phdrs.forEach((ph, idx) => ph.forEach((v, j) => elf.writeUInt32LE(v >>> 0, 52 + idx * 32 + j * 4)));

  rawCode.copy(elf, codeOffset);
  shstrtab.copy(elf, shstrOffset);

  const shdrs = [
    [1, 1, 6, baseAddr, codeOffset, rawCode.length, 4],
    [7, 8, 3, bssAddr, shstrOffset, 0x00400000, 4],
    [18, 8, 3, 0x9c000000, shstrOffset, 0x00100000, 4],
    [24, 3, 0, 0, shstrOffset, shstrtab.length, 1],
  ];
  shdrs.forEach((sh, idx) => {
    const s = shdrOffset + (idx + 1) * 40;
    elf.writeUInt32LE(sh[0], s + 0);
    elf.writeUInt32LE(sh[1], s + 4);
    elf.writeUInt32LE(sh[2], s + 8);
    elf.writeUInt32LE(sh[3] >>> 0, s + 12);
    elf.writeUInt32LE(sh[4], s + 16);
    elf.writeUInt32LE(sh[5], s + 20);
    elf.writeUInt32LE(sh[6], s + 32);
  });

  fs.writeFileSync(outElfPath, elf);
  console.log(`ELF32 EM_MN10300 written: ${path.resolve(outElfPath)} (base=0x${baseAddr.toString(16)}, bss=0x${bssAddr.toString(16)})`);
}

export function cmdScan(inPlainPath, bannerPrefix = 'LUMIX') {
  const plain = fs.readFileSync(inPlainPath);
  const info = parseUpdHeader(plain);
  const parts = parsePartitions(plain);
  console.log(`=== ${bannerPrefix} FIRMWARE X-RAY: ${info.modelId} v${info.fwVersionStr} ===`);
  console.log(`Partitions: ${parts.length}`);

  const progPart = parts.find(p => p.name === 'program');
  if (progPart) {
    const prog = plain.subarray(progPart.fileOff, progPart.fileOff + progPart.size);
    const vma = detectProgramVma(prog);
    let lastNonFF = prog.length - 1;
    while (lastNonFF >= 0 && prog[lastNonFF] === 0xff) lastNonFF--;
    const caveBytes = prog.length - 1 - lastNonFF;
    console.log(`Program VMA (detected): 0x${vma.toString(16)}`);
    console.log(`Free Code Cave (0xFF) : 0x${(lastNonFF + 1).toString(16)}..0x${(prog.length - 1).toString(16)} (${(caveBytes / 1024).toFixed(1)} KB)`);

    const needles = ['DMC-', 'D-LUX', 'V-LUX', '.upd', '.AHX', 'FIRMWARE.BIN', 'ROMDATA.BIN', 'SETUP.ADJ', '.RW2', '.RAW', 'AVCHD'];
    for (const n of needles) {
      let pos = 0, hits = [];
      while ((pos = prog.indexOf(n, pos)) !== -1 && hits.length < 3) {
        let s = pos; while (s > 0 && prog[s - 1] >= 0x20 && prog[s - 1] < 0x7f && pos - s < 24) s--;
        let e = pos + n.length; while (e < prog.length && prog[e] >= 0x20 && prog[e] < 0x7f && e - pos < 40) e++;
        hits.push(`0x${pos.toString(16)}:${JSON.stringify(prog.subarray(s, e).toString('ascii'))}`);
        pos += n.length;
      }
      if (hits.length) console.log(`  ${n.padEnd(13)} -> ${hits.join(', ')}`);
    }
  }

  const osdPart = parts.find(p => p.name === 'osdover');
  if (osdPart) {
    const osd = plain.subarray(osdPart.fileOff, osdPart.fileOff + osdPart.size);
    const batPos = osd.indexOf(Buffer.from('THIS BATTERY CANNOT', 'utf16le'));
    console.log(`OSD Magic / Battery   : 0x${osd.readUInt32LE(0).toString(16).padStart(8, '0')} / lockout @ ${batPos !== -1 ? '0x' + batPos.toString(16) : 'not found'}`);
  }
}

export function run(cmd, [a1, a2, a3], opts = {}) {
  const keyHex = opts.keyHex || DEFAULT_KEY_HEX;
  if (cmd === 'info') cmdInfo(a1, opts.infoBanner);
  else if (cmd === 'decrypt') cmdDecrypt(a1, a2 || a1.replace(/\.bin$/i, '_DECRYPTED.bin'), keyHex);
  else if (cmd === 'encrypt') cmdEncrypt(a1, a2 || a1.replace(/_DECRYPTED\.bin$/i, '_CUSTOM.bin'), opts.version, opts.rev, keyHex);
  else if (cmd === 'unpack') cmdUnpack(a1, a2 || 'decrypted_partitions', opts.explicitKeyHex || null);
  else if (cmd === 'repack') cmdRepack(a1, a2 || 'decrypted_partitions', a3 || a1.replace(/\.bin$/i, '_REPACKED.bin'));
  else if (cmd === 'wrap-elf') cmdWrapElf(a1, a2 || a1.replace(/\.bin$/i, '.elf'), a3 || 'auto');
  else if (cmd === 'scan') cmdScan(a1, opts.scanPrefix);
  else {
    throw new Error(`Unknown Lumix/UPD command: ${cmd}`);
  }
}
