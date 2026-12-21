import fs from 'node:fs';
import path from 'node:path';
import { sha256Hex, hex, hex64 } from '../lib/utils.mjs';

export const brand = 'fujifilm';

// First 16 bytes of the signed XP5 setup envelope as stored in a .DAT
// (inverted words: ffffffff 00000000 aaaaaaaa 55555555)
const SETUP_ENVELOPE_STORED = Buffer.from([
  0, 0, 0, 0, 255, 255, 255, 255, 85, 85, 85, 85, 170, 170, 170, 170,
]);

const TYPE6_INNER = 0x214;
const TYPE6_IMAGE = 0x274;

export function invert(buf) {
  const out = Buffer.allocUnsafe(buf.length);
  for (let i = 0; i < buf.length; i++) out[i] = buf[i] ^ 0xff;
  return out;
}

function validSignatureDer(data) {
  if (data.length < 8 || data[0] !== 0x30 || data[1] !== data.length - 2) return false;
  let pos = 2;
  for (let i = 0; i < 2; i++) {
    if (pos + 2 > data.length || data[pos] !== 2) return false;
    const len = data[pos + 1];
    pos += 2;
    if (len === 0 || len > 33 || pos + len > data.length) return false;
    const first = data[pos];
    if ((first & 0x80) !== 0) return false;
    if (len > 1 && first === 0 && (data[pos + 1] & 0x80) === 0) return false;
    if (len === 33 && first !== 0) return false;
    pos += len;
  }
  return pos === data.length;
}

export function parseOuterHeader(buf) {
  if (buf.length < 0x2c0) throw new Error('File too small for Fujifilm .DAT header.');
  const kind = buf.readUInt32LE(0);
  let payloadOffset;
  let xp5SetupEnvelope = false;
  if (kind === 3) {
    payloadOffset = 0x240;
  } else if (kind === 4) {
    payloadOffset = 0x25c;
  } else if (kind === 5) {
    payloadOffset = 0x268;
  } else if (kind === 6) {
    if (buf.subarray(0x274, 0x284).equals(SETUP_ENVELOPE_STORED)) {
      payloadOffset = 0x274;
      xp5SetupEnvelope = true;
    } else {
      payloadOffset = 0x27c;
    }
  } else if (kind === 7 || kind === 8) {
    payloadOffset = 0x2bc;
  } else {
    throw new Error(`Unsupported Fujifilm outer header type: ${kind}`);
  }

  let signatureDer = null;
  let signedLength = null;
  if (kind === 7 || kind === 8) {
    const maxLen = Math.min(72, buf.length - payloadOffset);
    for (let length = 8; length <= maxLen; length++) {
      const offset = buf.length - length;
      const der = buf.subarray(offset);
      if (validSignatureDer(der)) {
        signedLength = offset;
        signatureDer = der;
        break;
      }
    }
  }

  return {
    kind,
    versionMajor: buf.readUInt32LE(0x204),
    versionMinor: buf.readUInt32LE(0x208),
    payloadOffset,
    xp5SetupEnvelope,
    signedLength,
    signatureDer,
  };
}

export function isLengthContainer(buf) {
  return buf.length >= 0x100 && buf.subarray(0, 7).toString('ascii') === 'LENGTH=';
}

export function parseLengthSections(buf) {
  const sections = [];
  let pos = 0;
  while (pos !== -1 && pos + 0x100 <= buf.length) {
    const hit = buf.indexOf('LENGTH=', pos);
    if (hit === -1) break;
    const hdrBuf = buf.subarray(hit, hit + 0x100);
    const line = hdrBuf.toString('ascii').split(/\r?\n/)[0].trim();
    const lenMatch = line.match(/LENGTH=(\d+)/);
    const sumMatch = line.match(/SUM=(\d+)/);
    const verMatch = line.match(/VER=(\S+)/);
    const dvrMatch = line.match(/DVR=(\S+)/);
    const offMatch = line.match(/OFFSET=(\d+)/);
    if (!lenMatch) {
      pos = hit + 7;
      continue;
    }
    const length = parseInt(lenMatch[1], 10);
    // Header is padded with spaces up to the next 0x100-byte boundary
    const dataOffset = (hit + 0x100) & ~0xff;
    if (dataOffset + length > buf.length) break;
    const expectedSum = sumMatch ? (parseInt(sumMatch[1], 10) >>> 0) : null;
    let actualSum = 0;
    for (let i = dataOffset; i < dataOffset + length; i++) {
      actualSum = (actualSum + buf[i]) >>> 0;
    }
    sections.push({
      index: sections.length,
      headerOffset: hit,
      dataOffset,
      length,
      version: verMatch ? verMatch[1] : null,
      dvr: dvrMatch ? dvrMatch[1] : null,
      flashOffset: offMatch ? parseInt(offMatch[1], 10) : 0,
      expectedSum,
      actualSum,
      sumMatches: expectedSum === null ? null : actualSum === expectedSum,
      headerLine: line,
    });
    pos = dataOffset + length;
  }
  return sections;
}

export function detect(buf) {
  if (isLengthContainer(buf)) return true;
  if (buf.length < 0x2c0) return false;
  const kind = buf.readUInt32LE(0);
  if (kind < 3 || kind > 8) return false;
  // Sanity check: version words should be reasonable small integers (e.g. 0..99)
  const maj = buf.readUInt32LE(0x204);
  const min = buf.readUInt32LE(0x208);
  return maj <= 99 && min <= 999;
}

export function parseInnerHeader(data) {
  for (const width of [4, 8]) {
    if (data.length < width * 8) continue;
    const values = [];
    for (let i = 0; i < 8; i++) {
      const v = width === 4
        ? BigInt(data.readUInt32LE(i * 4))
        : data.readBigUInt64LE(i * 8);
      values.push(v);
    }
    if (values[0] === 0n && values[7] === 0xaaaaffffn) {
      return {
        wordBits: width * 8,
        base: values[1],
        initializedSize: values[2],
        entry: values[3],
      };
    }
  }
  return null;
}

export function decompressMethod4(source, byteMask = 0) {
  if (source.length < 20) throw new Error('Method-4 stream too short (< 20 bytes).');
  const mask32 = byteMask === 0 ? 0 : 0xffffffff;
  const unpacked = (source.readUInt32LE(0) ^ mask32) >>> 0;
  const packed = (source.readUInt32LE(4) ^ mask32) >>> 0;
  const pages = (source.readUInt32LE(8) ^ mask32) >>> 0;
  const pageSize = (source.readUInt32LE(12) ^ mask32) >>> 0;
  const method = (source.readUInt32LE(16) ^ mask32) >>> 0;

  if (pageSize !== 0x4000) throw new Error(`Invalid Method-4 page size: 0x${pageSize.toString(16)}`);
  if (method !== 4) throw new Error(`Invalid compression method: ${method}`);
  if (packed < 20 || packed > source.length) {
    throw new Error(`Invalid packed size ${packed} (available ${source.length})`);
  }
  const expectedPages = Math.ceil(packed / 0x4000);
  if (pages !== expectedPages) {
    throw new Error(`Invalid page count ${pages} (expected ${expectedPages})`);
  }
  const bodyLen = packed - 20;
  if (unpacked > bodyLen * 15) {
    throw new Error(`Unpacked size ${unpacked} exceeds max expansion ${bodyLen * 15}`);
  }

  const out = Buffer.allocUnsafe(unpacked);
  let pos = 20;
  let outPos = 0;
  let literals = 0;
  let matches = 0;

  while (pos < packed) {
    const cmd = source[pos++] ^ byteMask;
    if (cmd < 0x80) {
      const count = cmd;
      if (count === 0 || pos + count > packed) {
        throw new Error(`Invalid literal length ${count} at stream offset 0x${(pos - 1).toString(16)}`);
      }
      if (outPos + count > unpacked) {
        throw new Error(`Literal overflows unpacked size at stream offset 0x${pos.toString(16)}`);
      }
      if (byteMask === 0) {
        source.copy(out, outPos, pos, pos + count);
      } else {
        for (let i = 0; i < count; i++) out[outPos + i] = source[pos + i] ^ byteMask;
      }
      pos += count;
      outPos += count;
      literals++;
    } else {
      if (pos >= packed) {
        throw new Error(`Truncated match token at stream offset 0x${(pos - 1).toString(16)}`);
      }
      const second = source[pos++] ^ byteMask;
      const distance = ((cmd & 0x7f) << 4) | (second >>> 4);
      const length = second & 0x0f;
      if (distance === 0 || distance > outPos || length === 0) {
        throw new Error(`Invalid match (dist=${distance}, len=${length}) at stream offset 0x${(pos - 2).toString(16)}`);
      }
      if (outPos + length > unpacked) {
        throw new Error(`Match overflows unpacked size at stream offset 0x${pos.toString(16)}`);
      }
      const start = outPos - distance;
      if (distance === 1) {
        out.fill(out[start], outPos, outPos + length);
        outPos += length;
      } else {
        for (let i = 0; i < length; i++) {
          out[outPos + i] = out[start + i];
        }
        outPos += length;
      }
      matches++;
    }
  }

  if (outPos !== unpacked) {
    throw new Error(`Decoded size mismatch: got ${outPos}, declared ${unpacked}`);
  }

  return {
    data: out,
    compression: { packedSize: packed, unpackedSize: unpacked, pageSize, pageCount: pages, method, literals, matches },
  };
}

export function recompressMethod4(originalStream, replacement) {
  const { data: origDecoded, compression } = decompressMethod4(originalStream, 0);
  if (replacement.length !== compression.unpackedSize) {
    throw new Error(`Replacement size ${replacement.length} != original unpacked size ${compression.unpackedSize}`);
  }

  // Exact bit-for-bit fast path when replacement is unmodified
  if (replacement.equals(origDecoded)) {
    return Buffer.from(originalStream.subarray(0, compression.packedSize));
  }

  const pageSize = compression.pageSize; // 0x4000

  // Parse original stream into atomic ops, splitting at original 0x4000 page boundaries
  const ops = [];
  let cursor = 20;
  let written = 0;
  let firstDirtyOp = -1;
  while (cursor < compression.packedSize) {
    const startPage = Math.floor(cursor / pageSize);
    const token = originalStream[cursor++];
    if (token < 0x80) {
      const count = token;
      const origSlice = originalStream.subarray(cursor, cursor + count);
      const replSlice = replacement.subarray(written, written + count);
      if (firstDirtyOp === -1 && !origSlice.equals(replSlice)) firstDirtyOp = ops.length;
      ops.push({ kind: 'lit', data: replSlice, origEnd: cursor + count, startPage });
      cursor += count;
      written += count;
    } else {
      const second = originalStream[cursor++];
      const count = second & 0x0f;
      const distance = ((token & 0x7f) << 4) | (second >>> 4);
      let stillMatches = true;
      for (let n = 0; n < count; n++) {
        if (replacement[written + n] !== replacement[written + n - distance]) {
          stillMatches = false;
          break;
        }
      }
      if (stillMatches) {
        ops.push({ kind: 'match', cmd: token, sec: second, count, data: replacement.subarray(written, written + count), origEnd: cursor, startPage });
      } else {
        if (firstDirtyOp === -1) firstDirtyOp = ops.length;
        ops.push({ kind: 'lit', data: replacement.subarray(written, written + count), origEnd: cursor, startPage });
      }
      written += count;
    }
  }

  // Copy all untouched pages before firstDirtyOp verbatim (100% bit-for-bit identical!)
  const dirtyPage = ops[firstDirtyOp].startPage;
  const prefixEnd = dirtyPage === 0 ? 20 : dirtyPage * pageSize;
  const chunks = [Buffer.from(originalStream.subarray(0, prefixEnd))];
  let curLen = prefixEnd;

  // Keep only ops from dirtyPage onward
  const tailOps = [];
  for (const op of ops) {
    if (op.startPage >= dirtyPage) tailOps.push(op);
  }

  // Helper: flatten at least `need` raw bytes from the front of tailOps[idx..]
  function pullLitBytes(idx, need) {
    const parts = [];
    let got = 0;
    while (got < need && idx < tailOps.length) {
      const cur = tailOps[idx];
      if (cur.data.length <= need - got) {
        parts.push(cur.data);
        got += cur.data.length;
        idx++;
      } else {
        const take = need - got;
        parts.push(cur.data.subarray(0, take));
        tailOps[idx] = { kind: 'lit', data: cur.data.subarray(take) };
        got += take;
      }
    }
    return { bytes: Buffer.concat(parts), nextIdx: idx };
  }

  // Pack tailOps strictly inside 0x4000-byte input pages (ZERO crossings, NO 1-byte gap)
  let i = 0;
  while (i < tailOps.length) {
    const rem = pageSize - (curLen % pageSize);
    const op = tailOps[i];

    // Never allow a token to leave exactly 1 orphan byte before a 0x4000 page boundary
    if (op.kind === 'match') {
      if (rem >= 4 || rem === 2) {
        chunks.push(Buffer.from([op.cmd, op.sec]));
        curLen += 2;
        i++;
        continue;
      }
      // rem === 3: emit 2 bytes as literal (3 bytes total -> rem === 0)
      const { bytes, nextIdx } = pullLitBytes(i, 2);
      chunks.push(Buffer.from([bytes.length]), bytes);
      curLen += 1 + bytes.length;
      i = nextIdx;
      continue;
    }

    // op.kind === 'lit'
    const avail = op.data.length;
    const maxLit = Math.min(127, avail);

    if (rem === 2) {
      const { bytes, nextIdx } = pullLitBytes(i, 1);
      chunks.push(Buffer.from([bytes.length]), bytes);
      curLen += 1 + bytes.length;
      i = nextIdx;
      continue;
    }

    if (rem === 3) {
      const hasMore = avail >= 2 || i + 1 < tailOps.length;
      const { bytes, nextIdx } = pullLitBytes(i, hasMore ? 2 : 1);
      chunks.push(Buffer.from([bytes.length]), bytes);
      curLen += 1 + bytes.length;
      i = nextIdx;
      continue;
    }

    // rem >= 4
    let take = Math.min(maxLit, rem - 1);
    if (rem - (1 + take) === 1) {
      take -= 1;
    }
    const { bytes, nextIdx } = pullLitBytes(i, take);
    chunks.push(Buffer.from([bytes.length]), bytes);
    curLen += 1 + bytes.length;
    i = nextIdx;
  }

  const out = Buffer.concat(chunks);
  out.writeUInt32LE(out.length >>> 0, 4);
  out.writeUInt32LE(Math.ceil(out.length / pageSize) >>> 0, 8);
  return out;
}

export function scanMethod4Streams(datBuf) {
  const data = invert(datBuf);
  const mark = Buffer.from([0x00, 0x40, 0x00, 0x00, 0x04, 0x00, 0x00, 0x00]);
  const results = [];
  let pos = 12;

  while (pos + 8 <= data.length) {
    const hit = data.indexOf(mark, pos);
    if (hit === -1) break;
    const offset = hit - 12;
    pos = hit + 1;
    try {
      const { data: decoded, compression } = decompressMethod4(data.subarray(offset), 0);
      const inner = parseInnerHeader(decoded);
      results.push({ offset, decoded, compression, inner });
      pos = offset + compression.packedSize + 12;
    } catch {
      // False positive marker, keep scanning
    }
  }
  return results;
}

export function computeType6Sums(datBuf) {
  const kind = datBuf.readUInt32LE(0);
  if (kind !== 6) throw new Error(`Type-6 checksums only apply to type-6 updates (got type ${kind}).`);
  const innerWord = idx => datBuf.readUInt32LE(TYPE6_INNER + 4 * idx);
  const table = innerWord(14);
  const regions = [
    ['image',     0x20c,            0,             table,         true],
    ['table',     0x210,            table,         innerWord(15), true],
    ['trailer',   TYPE6_INNER + 8,  innerWord(3),  innerWord(4),  true],
    ['extra',     TYPE6_INNER,      innerWord(16), innerWord(17), true],
    ['segment-a', TYPE6_INNER + 80, innerWord(18), innerWord(19), false],
    ['segment-b', TYPE6_INNER + 92, innerWord(21), innerWord(22), false],
  ];

  return regions
    .filter(([name, storedAt, offset, size]) => {
      if (offset === 0xffffffff || size === 0xffffffff) return false;
      if (name === 'extra' && datBuf.readUInt32LE(storedAt) === 0xffffffff) return false;
      return true;
    })
    .map(([name, storedAt, offset, size, decoded]) => {
    const start = TYPE6_IMAGE + offset;
    if (start + size > datBuf.length) {
      throw new Error(`Region "${name}" (0x${start.toString(16)} + 0x${size.toString(16)}) exceeds file size.`);
    }
    let sum = 0;
    for (let i = start; i < start + size; i++) {
      sum = (sum + (decoded ? (datBuf[i] ^ 0xff) : datBuf[i])) >>> 0;
    }
    const computed = (~sum) >>> 0;
    const stored = datBuf.readUInt32LE(storedAt);
    return { name, storedAt, start, size, decoded, stored, computed, matches: stored === computed };
  });
}

export function resealType6Sums(datBuf) {
  const sums = computeType6Sums(datBuf);
  for (const s of sums) {
    datBuf.writeUInt32LE(s.computed, s.storedAt);
  }
  return sums;
}

export function cmdInfo(filePath) {
  const buf = fs.readFileSync(filePath);
  const sha256 = sha256Hex(buf);
  if (isLengthContainer(buf)) {
    const sections = parseLengthSections(buf);
    const allOk = sections.every(s => s.sumMatches !== false);
    console.log('=== FUJIFILM LENGTH= (MILBEAUT / X-A & X-T100/T200) INSPECTOR ===');
    console.log(`File                  : ${path.resolve(filePath)} (${buf.length} bytes / 0x${buf.length.toString(16)})`);
    console.log(`Container Type        : ASCII LENGTH= (Plaintext multi-section + 32-bit byte sum)`);
    console.log(`Version / DVR         : ${sections[0]?.version || 'unknown'} / DVR ${sections[0]?.dvr || 'n/a'}`);
    console.log(`SHA-256 (file)        : ${sha256}`);
    console.log(`Integrity Checksums   : ${sections.filter(s => s.sumMatches).length}/${sections.length} MATCH (${allOk ? 'OK' : 'FAIL'})`);
    console.log(`Support Status        : FULL (Plaintext sections + simple 32-bit byte sum — CFW-FULL)`);
    console.log(`Sections              : ${sections.length} found`);
    for (const s of sections) {
      console.log(`  [${String(s.index).padStart(2, '0')}] data=0x${s.dataOffset.toString(16).padStart(7, '0')}  size=0x${s.length.toString(16).padStart(7, '0')}  sum=${s.actualSum} (${s.sumMatches ? 'MATCH' : 'FAIL'})  ${s.headerLine}`);
    }
    return;
  }
  const hdr = parseOuterHeader(buf);
  console.log('=== FUJIFILM .DAT FIRMWARE INSPECTOR ===');
  console.log(`File                  : ${path.resolve(filePath)} (${buf.length} bytes / 0x${buf.length.toString(16)})`);
  console.log(`Container Type        : Type ${hdr.kind}${hdr.xp5SetupEnvelope ? ' (X-Processor 5 signed setup envelope)' : ''}`);
  console.log(`Version               : ${hdr.versionMajor}.${String(hdr.versionMinor).padStart(2, '0')}`);
  console.log(`Payload Offset        : 0x${hdr.payloadOffset.toString(16)}`);
  console.log(`SHA-256 (file)        : ${sha256}`);

  if (hdr.kind === 7 || hdr.kind === 8) {
    console.log(`ECDSA P-256 DER       : ${hdr.signatureDer ? `${hdr.signatureDer.length} bytes @ 0x${hdr.signedLength.toString(16)}` : 'NOT FOUND'}`);
    console.log(`Support Status        : READ-ONLY (Type ${hdr.kind} ECDSA P-256 signed — unpack/RE supported, no CFW flashing)`);
  } else if (hdr.kind === 6 && !hdr.xp5SetupEnvelope) {
    const sums = computeType6Sums(buf);
    const allOk = sums.every(s => s.matches);
    console.log(`Type-6 Integrity Sums : ${allOk ? `${sums.length}/${sums.length} MATCH` : 'MISMATCH'}`);
    for (const s of sums) {
      console.log(`  - ${s.name.padEnd(10)} @${hex(s.storedAt, 4)}  range=${hex(s.start, 7)}+${hex(s.size, 7)}  stored=${hex(s.stored)}  calc=${hex(s.computed)}  [${s.matches ? 'OK' : 'FAIL'}]`);
    }
    console.log(`Support Status        : UNVERIFIED / BRICK RISK (Method-4 + Type-6 reseal supported, NOT hardware-verified — X-H1 bricked on reboot in issue #4; secondary boot-time check suspected)`);
  } else if (hdr.xp5SetupEnvelope) {
    console.log(`Support Status        : READ-ONLY (X-Processor 5 signed setup envelope — unpack/RE supported)`);
  } else {
    console.log(`Support Status        : FULL (Type ${hdr.kind} — XOR 0xFF + Method-4 decompress/recompress supported)`);
  }

  const streams = scanMethod4Streams(buf);
  console.log(`Method-4 Streams      : ${streams.length} found`);
  streams.forEach((st, idx) => {
    const innerStr = st.inner
      ? `  inner(${st.inner.wordBits}-bit): base=${hex64(st.inner.base)} size=${hex64(st.inner.initializedSize)} entry=${hex64(st.inner.entry)}`
      : '';
    console.log(`  [${String(idx).padStart(2, '0')}] offset=0x${st.offset.toString(16).padStart(7, '0')}  packed=0x${st.compression.packedSize.toString(16).padStart(7, '0')}  unpacked=0x${st.compression.unpackedSize.toString(16).padStart(7, '0')}${innerStr}`);
  });
}

export function cmdDecrypt(inPath, outPath) {
  const buf = fs.readFileSync(inPath);
  const inv = invert(buf);
  fs.writeFileSync(outPath, inv);
  console.log(`Inverted (XOR 0xFF) Fujifilm image written: ${path.resolve(outPath)} (${inv.length} bytes)`);
}

export function cmdUnpack(inPath, outDir) {
  const buf = fs.readFileSync(inPath);
  if (isLengthContainer(buf)) {
    const sections = parseLengthSections(buf);
    fs.mkdirSync(outDir, { recursive: true });
    const manifest = {
      source: path.basename(inPath),
      sha256: sha256Hex(buf),
      kind: 'LENGTH=',
      sections: [],
    };
    for (const s of sections) {
      const file = `section_${String(s.index).padStart(2, '0')}_0x${s.dataOffset.toString(16)}.bin`;
      fs.writeFileSync(path.join(outDir, file), buf.subarray(s.dataOffset, s.dataOffset + s.length));
      manifest.sections.push({ ...s, file });
      console.log(`  [${String(s.index).padStart(2, '0')}] ${file.padEnd(28)} size=0x${s.length.toString(16).padStart(7, '0')}  sum=${s.sumMatches ? 'MATCH' : 'FAIL'}`);
    }
    fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
    console.log(`${sections.length} LENGTH= section(s) extracted to: ${path.resolve(outDir)}`);
    return;
  }
  const hdr = parseOuterHeader(buf);
  fs.mkdirSync(outDir, { recursive: true });

  if (hdr.kind === 3) {
    const dec = Buffer.from(buf.subarray(hdr.payloadOffset));
    for (let i = 0; i < dec.length; i++) dec[i] ^= 0xff;
    fs.writeFileSync(path.join(outDir, 'payload_decrypted.bin'), dec);
    fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify({
      source: path.basename(inPath),
      sha256: sha256Hex(buf),
      kind: hdr.kind,
      version: `${hdr.versionMajor}.${String(hdr.versionMinor).padStart(2, '0')}`,
      payloadOffsetHex: '0x' + hdr.payloadOffset.toString(16),
      decryptedSize: dec.length,
    }, null, 2));
    console.log(`Type 3 XOR 0xFF payload (${dec.length} bytes) extracted to: ${path.resolve(outDir)}`);
    return;
  }

  const streams = scanMethod4Streams(buf);

  const manifest = {
    source: path.basename(inPath),
    sha256: sha256Hex(buf),
    kind: hdr.kind,
    version: `${hdr.versionMajor}.${String(hdr.versionMinor).padStart(2, '0')}`,
    payloadOffsetHex: '0x' + hdr.payloadOffset.toString(16),
    streams: [],
  };

  streams.forEach((st, idx) => {
    const file = `stream_${String(idx).padStart(2, '0')}_0x${st.offset.toString(16)}.bin`;
    fs.writeFileSync(path.join(outDir, file), st.decoded);
    const entry = {
      index: idx,
      file,
      datOffsetHex: '0x' + st.offset.toString(16),
      packedSize: st.compression.packedSize,
      unpackedSize: st.compression.unpackedSize,
      innerHeader: st.inner
        ? {
            wordBits: st.inner.wordBits,
            baseHex: hex64(st.inner.base),
            initializedSizeHex: hex64(st.inner.initializedSize),
            entryHex: hex64(st.inner.entry),
          }
        : null,
    };
    manifest.streams.push(entry);
    console.log(`  [${String(idx).padStart(2, '0')}] ${file.padEnd(28)} packed=0x${st.compression.packedSize.toString(16).padStart(7, '0')}  unpacked=0x${st.compression.unpackedSize.toString(16).padStart(7, '0')}`);
  });

  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(`${streams.length} Method-4 stream(s) extracted to: ${path.resolve(outDir)}`);
}

export function cmdVerify(inPath) {
  const buf = fs.readFileSync(inPath);
  const sums = computeType6Sums(buf);
  let allOk = true;
  for (const s of sums) {
    if (!s.matches) allOk = false;
    console.log(`${s.name.padEnd(10)} @${hex(s.storedAt, 4)}  stored=${hex(s.stored)}  computed=${hex(s.computed)}  ${s.matches ? 'MATCH' : 'MISMATCH'}`);
  }
  if (!allOk) process.exit(2);
}

export function cmdReseal(inPath, outPath) {
  const buf = Buffer.from(fs.readFileSync(inPath));
  const sums = resealType6Sums(buf);
  fs.writeFileSync(outPath, buf);
  console.log(`Resealed Type-6 image written: ${path.resolve(outPath)}`);
  for (const s of sums) {
    console.log(`  ${s.name.padEnd(10)} @${hex(s.storedAt, 4)}  ${hex(s.stored)} -> ${hex(s.computed)}`);
  }
}

export function run(cmd, [a1, a2, a3]) {
  if (cmd === 'info') cmdInfo(a1);
  else if (cmd === 'decrypt') cmdDecrypt(a1, a2 || a1.replace(/\.dat$/i, '_INVERTED.bin'));
  else if (cmd === 'unpack') cmdUnpack(a1, a2 || 'fujifilm_streams');
  else if (cmd === 'verify') cmdVerify(a1);
  else if (cmd === 'reseal') cmdReseal(a1, a2 || a1.replace(/\.dat$/i, '_RESEALED.DAT'));
  else {
    throw new Error(`Unknown Fujifilm command: ${cmd}. Supported: info, decrypt, unpack, verify, reseal`);
  }
}
