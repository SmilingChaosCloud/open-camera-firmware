import fs from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';

export function sha256Hex(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

export function md5Buf(buf) {
  return crypto.createHash('md5').update(buf).digest();
}

export function md5Hex(buf) {
  return md5Buf(buf).toString('hex');
}

export function crc32U32(buf) {
  return zlib.crc32(buf) >>> 0;
}

export function shannonEntropy(buf) {
  if (buf.length === 0) return 0;
  const counts = new Uint32Array(256);
  for (let i = 0; i < buf.length; i++) counts[buf[i]]++;
  let h = 0;
  for (let i = 0; i < 256; i++) {
    if (counts[i] > 0) {
      const p = counts[i] / buf.length;
      h -= p * Math.log2(p);
    }
  }
  return h;
}

export function getFlag(argv, flagName) {
  const idx = argv.indexOf(flagName);
  return idx !== -1 && idx + 1 < argv.length ? argv[idx + 1] : null;
}

export function hex(n, width = 8) {
  return '0x' + (n >>> 0).toString(16).padStart(width, '0');
}

export function hex64(n) {
  return '0x' + BigInt(n).toString(16);
}

let cachedKeysCatalog = null;
let cachedModelsCatalog = null;

export function lookupCatalogKey(brandName, mode, modelId) {
  if (!modelId) return null;
  try {
    if (!cachedKeysCatalog) {
      const catalogPath = new URL('../keys.json', import.meta.url);
      cachedKeysCatalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
    }
    return cachedKeysCatalog?.[brandName]?.[mode]?.[modelId.toUpperCase()] ?? null;
  } catch {
    return null;
  }
}

export function loadModelsCatalog() {
  if (cachedModelsCatalog) return cachedModelsCatalog;
  try {
    const catalogPath = new URL('../models.json', import.meta.url);
    const data = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
    cachedModelsCatalog = Array.isArray(data?.models) ? data.models : [];
  } catch {
    cachedModelsCatalog = [];
  }
  return cachedModelsCatalog;
}

export function lookupModelByCode(brandName, code) {
  if (!code) return null;
  const target = String(code).toLowerCase();
  const brand = String(brandName).toLowerCase();
  return loadModelsCatalog().find(
    m => m.brand?.toLowerCase() === brand && m.modelCode && String(m.modelCode).toLowerCase() === target
  ) ?? null;
}
