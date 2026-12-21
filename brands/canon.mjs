/**
 * brands/canon.mjs — Canon EOS .FIR Firmware Module (Strictly Read-Only)
 *
 * Supported formats:
 *   - FIR v4 (`0x120` header, `updaterOff === 0x0b0`):
 *       * `v4-xor` (2007–2009 DIGIC III/IV): `0xc0..0x120` all zero; updaters XOR-obfuscated
 *         with Magic Lantern / CHDK `t512`/`t513` rolling tables (`0x37`), verified against
 *         DryOS (`gaonisoy`) or VxWorks (`Copyrigh`) magic. `firmware_data` remains AES.
 *       * `v4-aes` (2010–2020 DIGIC 4/5/6/7/8, incl. PowerShot-lineage `0x00000412`/`0x00000811`):
 *         non-zero `0xc0..0x120`; read-only `info`/`unpack`.
 *   - FIR v5 / v6 (`0x100` updater offset, ECDSA `secp256r1` P-256 — DIGIC 8 & DIGIC X):
 *       * Verifies `~sum32`, region table (`0x44`), and ECDSA P-256 `(r1, s1)` / `(r2, s2)`
 *         against publicly known DIGIC 8 / DIGIC 10/X public keys (`d810_verif.py`).
 *       * Read-only `info`/`unpack`.
 *   - FIR v7-bundle (`0x37582111` magic — DIGIC X + DIGIC Accelerator, e.g. EOS R1 / R5 Mk II):
 *       * Container bundling multiple `v6` `.FIR` images at `0x30..0x50`; read-only `info`/`unpack`.
 *
 * Strictly READ-ONLY: zero encrypt / write / repack / reseal paths.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { sha256Hex, hex, lookupModelByCode } from '../lib/utils.mjs';

export const brand = 'canon';

const POWERSHOT_LINEAGE_EOS_MODELS = new Set([
  0x00000412, // EOS M50 / Kiss M
  0x00000811, // EOS M6 Mark II
]);

const CINEMA_EOS_MODELS = new Set([
  0x00000808, // Cinema EOS (DIGIC 8)
  0x40000206, // Cinema EOS C500 Mark II
  0x40000213, // Cinema EOS C300 Mark III
  0x40000214, // Cinema EOS
  0x40000218, // Cinema EOS C70
  0x40010206, // Cinema EOS
]);

const KNOWN_MODELS = {
  // PowerShot-lineage EOS M
  0x00000412: 'EOS M50 / Kiss M',
  0x00000811: 'EOS M6 Mark II',

  // Cinema EOS (from d810_verif.py)
  0x00000808: 'Canon Cinema EOS (DIGIC 8)',
  0x40000206: 'Cinema EOS C500 Mark II',
  0x40000213: 'Cinema EOS C300 Mark III',
  0x40000214: 'Cinema EOS',
  0x40000218: 'Cinema EOS C70',
  0x40010206: 'Cinema EOS',

  // v4-XOR (2007–2009 DIGIC III / IV)
  0x80000169: 'EOS-1D Mark III',
  0x80000176: 'EOS 450D / Rebel XSi / Kiss X2',
  0x80000190: 'EOS 40D',
  0x80000215: 'EOS-1Ds Mark III',
  0x80000218: 'EOS 5D Mark II',
  0x80000250: 'EOS 7D',
  0x80000252: 'EOS 500D / Rebel T1i / Kiss X3',
  0x80000254: 'EOS 1000D / Rebel XS / Kiss F',
  0x80000261: 'EOS 50D',
  0x80000281: 'EOS-1D Mark IV',

  // v4-AES (2010–2020 DIGIC 4 / 5 / 6 / 7 / 8)
  0x80000269: 'EOS-1D X',
  0x80000270: 'EOS 550D / Rebel T2i / Kiss X4',
  0x80000285: 'EOS 5D Mark III',
  0x80000286: 'EOS 600D / Rebel T3i / Kiss X5',
  0x80000287: 'EOS 60D',
  0x80000288: 'EOS 1100D / Rebel T3 / Kiss X50',
  0x80000289: 'EOS 7D Mark II',
  0x80000301: 'EOS 650D / Rebel T4i / Kiss X6i',
  0x80000302: 'EOS 6D',
  0x80000325: 'EOS 70D',
  0x80000326: 'EOS 700D / Rebel T5i / Kiss X7i',
  0x80000327: 'EOS 1200D / Rebel T5 / Kiss X70',
  0x80000328: 'EOS-1D X Mark II',
  0x80000331: 'EOS M',
  0x80000346: 'EOS 100D / Rebel SL1 / Kiss X7',
  0x80000347: 'EOS 760D / Rebel T6s / 8000D',
  0x80000349: 'EOS 5D Mark IV',
  0x80000350: 'EOS 80D',
  0x80000355: 'EOS M2',
  0x80000374: 'EOS M3',
  0x80000382: 'EOS 5DS',
  0x80000393: 'EOS 750D / Rebel T6i / Kiss X8i',
  0x80000394: 'EOS M10',
  0x80000401: 'EOS 5DS R',
  0x80000404: 'EOS 1300D / Rebel T6 / Kiss X80',
  0x80000405: 'EOS 800D / Rebel T7i / Kiss X9i',
  0x80000406: 'EOS 6D Mark II',
  0x80000407: 'EOS M5',
  0x80000408: 'EOS 77D / 9000D',
  0x80000409: 'EOS M6',
  0x80000417: 'EOS 200D / Rebel SL2 / Kiss X9',
  0x80000418: 'EOS M100',
  0x80000422: 'EOS 3000D / 4000D / Rebel T100',
  0x80000432: 'EOS 1500D / 2000D / Rebel T7',

  // v5 / v6 ECDSA (DIGIC 8 / DIGIC X)
  0x80000421: 'EOS R5',
  0x80000424: 'EOS R',
  0x80000428: 'EOS-1D X Mark III',
  0x80000433: 'EOS RP',
  0x80000436: 'EOS 200D II / 250D / Rebel SL3',
  0x80000437: 'EOS 90D',
  0x80000446: 'EOS 850D / Rebel T8i / Kiss X10i',
  0x80000450: 'EOS R3',
  0x80000453: 'EOS R6',
  0x80000454: 'EOS Ra',
  0x80000456: 'EOS M200',
  0x80000464: 'EOS R7',
  0x80000465: 'EOS R10',
  0x80000468: 'EOS M50 Mark II / Kiss M2',
  0x80000480: 'EOS R50',
  0x80000481: 'EOS R6 Mark II',
  0x80000487: 'EOS R8',
  0x80000498: 'EOS R100',
  0x80000516: 'EOS R50 V',
  0x80000517: 'EOS R6 V',
  0x80000518: 'EOS R6 Mark III',
  0x80000543: 'EOS R8 Mark II',

  // v7-bundle (DIGIC X + DIGIC Accelerator)
  0x80000495: 'EOS R1',
  0x80000496: 'EOS R5 Mark II',
};

// Publicly documented Magic Lantern / CHDK v4-XOR tables (fir_tool2.py / dissect_fw3_2)
const T512 = Uint8Array.from([
  0x07, 0x9e, 0xd5, 0x5e, 0x19, 0xb5, 0xe6, 0x2b, 0x17, 0xa5, 0xc1, 0xa2, 0xbd, 0x59, 0x38, 0x68,
  0xec, 0xfe, 0x2d, 0x8c, 0x14, 0x99, 0xe6, 0xb9, 0x54, 0xad, 0x85, 0x84, 0x40, 0x48, 0xce, 0x78,
  0xa4, 0xa0, 0xa7, 0x4b, 0xec, 0x59, 0xcd, 0x93, 0xd8, 0x8c, 0xa7, 0x33, 0xb0, 0xa1, 0x78, 0x66,
  0x0a, 0x8c, 0xb6, 0x26, 0x80, 0xdb, 0x49, 0xc1, 0x54, 0xd9, 0x88, 0x0c, 0xa2, 0x8a, 0xf1, 0x68,
  0x2a, 0xbc, 0x12, 0x93, 0x23, 0x74, 0x11, 0x4c, 0x66, 0x67, 0x93, 0x81, 0x12, 0x6b, 0x04, 0x52,
  0x79, 0xec, 0x90, 0xd4, 0xf7, 0x1e, 0xb9, 0x6b, 0xeb, 0x6c, 0xf9, 0x86, 0x58, 0x97, 0xda, 0xf0,
  0x7d, 0x3d, 0xc4, 0xea, 0x8f, 0x48, 0x75, 0x21, 0x62, 0xc7, 0x5f, 0xfb, 0x93, 0xf9, 0xc3, 0x91,
  0x83, 0xf6, 0x64, 0x46, 0xa9, 0x14, 0x64, 0xcb, 0xf2, 0x4c, 0xab, 0x8f, 0xe9, 0xae, 0xc9, 0xe8,
  0xc3, 0x5d, 0xc0, 0x07, 0xd4, 0xd2, 0xd5, 0xec, 0x7e, 0x89, 0x3e, 0x65, 0x66, 0xda, 0x2a, 0xb1,
  0xb7, 0xd0, 0x47, 0x0a, 0x3a, 0x93, 0x52, 0x49, 0x5f, 0xab, 0xd7, 0x21, 0x79, 0xf0, 0xf7, 0xaf,
  0x90, 0x60, 0x52, 0x88, 0x80, 0x7f, 0x31, 0xba, 0xf3, 0x2d, 0x04, 0xa2, 0xe8, 0x66, 0xb5, 0x68,
  0x6d, 0x15, 0x58, 0x94, 0x1c, 0xc4, 0x16, 0x68, 0xf3, 0xe2, 0x20, 0x68, 0x89, 0x3e, 0x08, 0xd8,
  0x43, 0xa2, 0xd0, 0x27, 0x55, 0x58, 0x51, 0xf6, 0x8b, 0x49, 0x14, 0xf6, 0xe9, 0xbd, 0x37, 0xfb,
  0x80, 0xba, 0x99, 0xad, 0x4c, 0x55, 0xc1, 0xdd, 0x89, 0xde, 0xf8, 0x2d, 0x72, 0x2c, 0xb9, 0x37,
  0x84, 0x45, 0x34, 0x9d, 0xbe, 0x83, 0x42, 0x9a, 0x2d, 0xd7, 0x78, 0xe5, 0x0f, 0xac, 0xa7, 0xcc,
  0xc3, 0x35, 0xdc, 0x56, 0x7f, 0xbd, 0xc4, 0xbf, 0xa1, 0x41, 0x44, 0x5f, 0xad, 0x45, 0x68, 0x65,
  0x7f, 0x10, 0x73, 0x4b, 0x89, 0x72, 0x2f, 0xda, 0xd0, 0xc3, 0x3f, 0x26, 0xd9, 0x5e, 0x94, 0x61,
  0xf8, 0x21, 0x19, 0xd5, 0xf9, 0x1b, 0x18, 0xf5, 0xdd, 0x26, 0x79, 0xf4, 0xf2, 0x44, 0x77, 0x44,
  0xcd, 0x83, 0x44, 0x12, 0xce, 0x37, 0xb9, 0x25, 0xde, 0x0f, 0x12, 0x2a, 0x5d, 0xd6, 0x7d, 0x1f,
  0x39, 0x10, 0x4f, 0x7f, 0xb9, 0x75, 0x1c, 0xab, 0x8b, 0x43, 0xeb, 0x3d, 0xc1, 0x8c, 0xcb, 0x2b,
  0x1e, 0x45, 0x7d, 0x31, 0x1a, 0xc9, 0x8b, 0xdb, 0x65, 0xd0, 0x75, 0x50, 0xeb, 0xb3, 0x65, 0xfb,
  0x05, 0xce, 0xc0, 0xcf, 0x58, 0x24, 0xfb, 0x1c, 0x94, 0x4b, 0x6a, 0x15, 0xef, 0x32, 0xb3, 0x9b,
  0x63, 0x91, 0xc2, 0x61, 0xe6, 0x66, 0x0a, 0xca, 0xa8, 0xe5, 0x5b, 0x98, 0x95, 0x52, 0xaa, 0x9f,
  0xc5, 0xb0, 0x9d, 0x3a, 0x98, 0x43, 0x2d, 0x7d, 0x14, 0x74, 0x34, 0x6b, 0xb1, 0x11, 0x19, 0x64,
  0x07, 0x7d, 0x11, 0x0b, 0x13, 0x77, 0xe4, 0x46, 0x86, 0xef, 0x2b, 0x7f, 0x5e, 0x05, 0xf1, 0xb4,
  0x12, 0xc3, 0xab, 0x34, 0xca, 0x64, 0x62, 0x76, 0xa1, 0xdf, 0x37, 0x8f, 0xbf, 0xfa, 0xb3, 0x5c,
  0xe4, 0x59, 0x84, 0x22, 0xd1, 0x26, 0x8b, 0x5f, 0x8d, 0x44, 0x92, 0xd5, 0xdd, 0x61, 0x0f, 0xf2,
  0xa1, 0xc9, 0x02, 0x9c, 0x6f, 0xac, 0x4a, 0x36, 0x99, 0x19, 0xdf, 0xf3, 0x20, 0xbf, 0xd9, 0x02,
  0xae, 0x08, 0xf7, 0xc0, 0x6d, 0xa8, 0x24, 0x93, 0x94, 0xd4, 0x40, 0xf9, 0x67, 0xe2, 0x5c, 0x3b,
  0x37, 0xdf, 0xc8, 0xdb, 0x70, 0x18, 0xc5, 0xa2, 0x55, 0x5a, 0x04, 0xb6, 0x40, 0x63, 0xde, 0xf6,
  0x4c, 0x78, 0x6f, 0xc7, 0xc2, 0x59, 0xb6, 0x8b, 0xf4, 0x35, 0x31, 0x19, 0x4f, 0xe2, 0x56, 0x39,
  0x50, 0x5c, 0x65, 0x0c, 0x29, 0xf2, 0x22, 0xe1, 0x35, 0x51, 0xe1, 0x91, 0x89, 0x52, 0xf3, 0x64,
]);

const T513 = Uint8Array.from([
  0xb8, 0xe4, 0x0f, 0xd5, 0xac, 0x6b, 0x38, 0x5f, 0x4f, 0x75, 0x21, 0x0f, 0x38, 0x3b, 0x43, 0x0d, 0x9f, 0xd8, 0x46, 0xca,
  0xb0, 0x7c, 0x26, 0x71, 0x6d, 0xca, 0xb4, 0x48, 0xbe, 0x3c, 0x96, 0xae, 0xce, 0x63, 0x88, 0xc2, 0x9a, 0x63, 0x49, 0x5f,
  0xef, 0xb9, 0x1f, 0xb8, 0x46, 0x66, 0x98, 0xf3, 0x95, 0xb9, 0xbf, 0xba, 0x15, 0x47, 0x56, 0x3a, 0x70, 0x88, 0x0a, 0x8d,
  0x20, 0x3c, 0x2e, 0x1a, 0x76, 0xde, 0xe8, 0xb6, 0x9a, 0x65, 0x6b, 0xd8, 0x93, 0xf1, 0x55, 0xc5, 0x65, 0xa7, 0x97, 0xf3,
  0xc7, 0x43, 0x2e, 0xed, 0xa5, 0x19, 0x80, 0xb4, 0xfe, 0x39, 0x02, 0xd2, 0xde, 0xf7, 0x4d, 0x31, 0x61, 0x10, 0xc0, 0x45,
  0x26, 0x9d, 0x37, 0x94, 0x2c, 0x19, 0xa7, 0xc7, 0x1a, 0xac, 0xd8, 0xec, 0xfa, 0x9d, 0x2e, 0x18, 0xfb, 0x8e, 0x26, 0x25,
  0xad, 0x43, 0xc0, 0x59, 0x3b, 0x6e, 0x55, 0xfa, 0x27, 0x18, 0x21, 0xed, 0x36, 0x54, 0x04, 0xb9, 0x9b, 0x54, 0x5e, 0x12,
  0x31, 0x9e, 0x86, 0xbc, 0xd6, 0x7a, 0x54, 0xf2, 0x02, 0x8b, 0x39, 0xc1, 0x4a, 0xad, 0x3d, 0x3a, 0x12, 0x5a, 0x90, 0x3d,
  0xd5, 0x6f, 0x4e, 0x30, 0xe5, 0xfc, 0xaf, 0x75, 0x10, 0xb2, 0x0e, 0xe2, 0x8a, 0x9f, 0x46, 0x2b, 0x34, 0xea, 0x87, 0x73,
  0xb7, 0x39, 0x51, 0x9b, 0xab, 0x62, 0x27, 0xa8, 0xf1, 0xd7, 0xe7, 0xf2, 0xe3, 0xae, 0x9f, 0x21, 0x8f, 0x8f, 0x70, 0x0d,
  0x4b, 0x0d, 0x7b, 0x25, 0xfc, 0xc9, 0x8c, 0xf6, 0xd5, 0x21, 0xc1, 0xc8, 0xf9, 0x75, 0xad, 0xe7, 0xa7, 0xb3, 0xf5, 0x31,
  0xb1, 0xf6, 0x66, 0x7b, 0xca, 0x34, 0xda, 0xcd, 0x37, 0xab, 0x80, 0x44, 0x2f, 0x1c, 0x5b, 0xd3, 0x05, 0x94, 0x65, 0xc7,
  0xdc, 0xc3, 0x82, 0xaf, 0x8f, 0xa6, 0x56, 0x62, 0x28, 0x54, 0x7e, 0xf8, 0xee, 0x49, 0x78, 0xd9, 0x4b, 0xa8, 0x81, 0xdd,
  0x3b, 0x71, 0xd2, 0x36, 0xb9, 0x18, 0xc9, 0x2d, 0xd7, 0x78, 0xfd, 0x66, 0xe7, 0x85, 0xf2, 0x0f, 0xfc, 0xeb, 0x8b, 0x93,
  0x76, 0x48, 0x53, 0xf8, 0x05, 0x94, 0x93, 0xac, 0x68, 0xe2, 0x3a, 0xb2, 0xe4, 0x65, 0x8b, 0x47, 0x75, 0x49, 0xf4, 0x5f,
  0x59, 0x64, 0x5a, 0x16, 0x3b, 0xb2, 0xb7, 0x37, 0x50, 0xa3, 0xba, 0x4b, 0xb4, 0xe6, 0xaf, 0x9a, 0xc7, 0x6e, 0x15, 0x51,
  0x88, 0xb5, 0xe0, 0xfa, 0x09, 0xb4, 0x90, 0x47, 0xdd, 0x3d, 0x86, 0x90, 0xa9, 0x12, 0x30, 0x2f, 0x79, 0x83, 0xdf, 0xf1,
  0xa8, 0x2d, 0xc9, 0xbc, 0xfb, 0xbd, 0x61, 0x93, 0x3f, 0x18, 0xb9, 0x38, 0x5c, 0xca, 0x20, 0x58, 0x3b, 0x1c, 0xf3, 0xd9,
  0x56, 0xbe, 0x5f, 0x1a, 0x3e, 0x0f, 0x18, 0xd5, 0xf1, 0xa2, 0xfd, 0x8b, 0xb0, 0x27, 0x67, 0x0f, 0xb8, 0x4d, 0x51, 0xeb,
  0x8b, 0x2c, 0x50, 0x14, 0xdc, 0xd2, 0xad, 0x7e, 0x06, 0xfe, 0x6a, 0x4d, 0x26, 0x38, 0x37, 0x9e, 0x77, 0x16, 0xbf, 0xb4,
  0xa0, 0xf9, 0x0a, 0x64, 0x0e, 0x7f, 0xd0, 0xf4, 0xe5, 0x72, 0x82, 0x72, 0xc8, 0x7a, 0xb7, 0xec, 0x8d, 0x53, 0x14, 0x2d,
  0xa5, 0x98, 0xad, 0xbe, 0x17, 0x83, 0x42, 0xd4, 0xc4, 0x04, 0xe7, 0xc2, 0x4d, 0x20, 0x05, 0xde, 0xaa, 0xe8, 0x09, 0xe7,
  0x45, 0x15, 0x74, 0xef, 0x7f, 0x6e, 0x38, 0x76, 0xaa, 0x5b, 0x44, 0xcc, 0xfd, 0x82, 0x12, 0xf6, 0xda, 0x33, 0x84, 0x0a,
  0x6a, 0x5b, 0x34, 0xe7, 0x9e, 0x22, 0x10, 0xf5, 0x8c, 0xa0, 0xca, 0x92, 0x58, 0xa1, 0xd0, 0x46, 0x47, 0xda, 0xf6, 0x43,
  0x3c, 0xf1, 0x17, 0x8f, 0x50, 0xe4, 0xfd, 0x33, 0xbd, 0x46, 0x83, 0x41, 0x0e, 0xd5, 0x27, 0x0d, 0xb2, 0x87, 0x86, 0x16,
  0x82, 0x1d, 0xdd, 0xe7, 0xe1, 0xef, 0x29, 0x5d, 0x48, 0xf4, 0xfc, 0xf2, 0x1d,
]);

// Public secp256r1 (NIST P-256) firmware signing keys from lclevy/d8_oracle (d810_verif.py)
const SPKI_P256_PREFIX = Buffer.from('3059301306072a8648ce3d020106082a8648ce3d030107034200', 'hex');
const ECDSA_PUBLIC_KEYS = [
  {
    digicGen: 8,
    key: crypto.createPublicKey({
      key: Buffer.concat([
        SPKI_P256_PREFIX,
        Buffer.from('04DBB4D364EE83CDF72C3A595A09BE2C2D8170847D8C4F566FC7FE099D43EE71EFE548A0C26FCC8AE424B918C2E08171DC78C83920AD8697E82EC0BBF8EDAEF1CF', 'hex'),
      ]),
      format: 'der',
      type: 'spki',
    }),
  },
  {
    digicGen: 10,
    key: crypto.createPublicKey({
      key: Buffer.concat([
        SPKI_P256_PREFIX,
        Buffer.from('045e3b144079d39dc0ef01e72cb8d5eba8c4bec6f95b00bd0393d914f146c16330de731d6c646d5b648c1e4db8c1f36752ef41aefa71173c8deabb395a38521220', 'hex'),
      ]),
      format: 'der',
      type: 'spki',
    }),
  },
];

const V7_BUNDLE_MAGIC = 0x37582111;

function isEosModelId(modelId, updaterOff) {
  if (((modelId & 0xffff0000) >>> 0) === 0x80000000) return true;
  if (updaterOff === 0xb0 && POWERSHOT_LINEAGE_EOS_MODELS.has(modelId)) return true;
  if (updaterOff === 0x100 && CINEMA_EOS_MODELS.has(modelId)) return true;
  return false;
}

function readAsciiZ(buf, start, end) {
  const slice = buf.subarray(start, end);
  const nul = slice.indexOf(0);
  return slice.subarray(0, nul >= 0 ? nul : slice.length).toString('ascii').trim();
}

export function detect(head) {
  if (!Buffer.isBuffer(head) || head.length < 0x50) return false;

  // FIR v7-bundle (2024+ DIGIC Accelerator)
  if (head.readUInt32LE(0x00) === V7_BUNDLE_MAGIC) {
    const embeddedCount = head.readUInt32LE(0x04);
    const modelId = head.readUInt32LE(0x10);
    const firstOff = head.readUInt32LE(0x30);
    if (
      embeddedCount < 1 ||
      embeddedCount > 8 ||
      ((modelId & 0xffff0000) >>> 0) !== 0x80000000 ||
      firstOff !== 0x50
    ) {
      return false;
    }
    let prev = 0;
    for (let i = 0; i < embeddedCount; i++) {
      const off = head.readUInt32LE(0x30 + i * 4);
      if (off < 0x50 || off <= prev) return false;
      prev = off;
    }
    return true;
  }

  if (head.length < 0x120) return false;

  const modelId = head.readUInt32LE(0x00);
  const updaterOff = head.readUInt32LE(0x24);
  const flasherOff = head.readUInt32LE(0x28);
  const fwDataOff = head.readUInt32LE(0x30);
  const totalSize = head.readUInt32LE(0x38);
  const fwDataSize = head.readUInt32LE(0x64);

  if (
    flasherOff !== 0x120 ||
    totalSize < 0x120 ||
    fwDataOff < 0x120 ||
    fwDataOff + fwDataSize !== totalSize
  ) {
    return false;
  }

  if (updaterOff === 0xb0) {
    return isEosModelId(modelId, 0xb0);
  }
  if (updaterOff === 0x100) {
    if (!isEosModelId(modelId, 0x100)) return false;
    const regionCount = head.readUInt32LE(0x44);
    return regionCount >= 2 && regionCount <= 16;
  }
  return false;
}

export function computeGlobalChecksum(buf) {
  let sum = 0;
  for (let i = 0; i < buf.length; i++) {
    if (i >= 0x20 && i < 0x24) continue;
    sum = (sum + buf[i]) >>> 0;
  }
  return (~sum) >>> 0;
}

export function xorDecodeV4(buf, offset, length, seed) {
  if (!Buffer.isBuffer(buf)) throw new TypeError('buf must be a Buffer');
  if (!Number.isInteger(offset) || !Number.isInteger(length) || offset < 0 || length < 0 || offset + length > buf.length) {
    throw new RangeError(`xorDecodeV4 out of bounds: offset=${offset}, length=${length}, bufLen=${buf.length}`);
  }
  const s = seed >>> 0;
  let o512 = s & 0x1ff;
  let o513 = s % 513;
  const out = Buffer.allocUnsafe(length);
  for (let i = 0; i < length; i++) {
    out[i] = buf[offset + i] ^ T512[o512] ^ T513[o513] ^ 0x37;
    o512 = (o512 + 1) % 512;
    o513 = (o513 + 1) % 513;
  }
  return out;
}

export function verifyPlaintextUpdater(decBuf) {
  if (!Buffer.isBuffer(decBuf) || decBuf.length < 16) {
    return { ok: false, os: null };
  }
  const head = decBuf.subarray(0, Math.min(64, decBuf.length));
  if (head.includes('gaonisoy')) {
    return { ok: true, os: 'DryOS' };
  }
  if (head.includes('Copyrigh')) {
    return { ok: true, os: 'VxWorks' };
  }
  return { ok: false, os: null };
}

function readSigComponent(buf, off) {
  const len = buf.readUInt32LE(off);
  if (len === 0 || len > 32) {
    return null;
  }
  const raw = buf.subarray(off + 4, off + 4 + len);
  if (len < 32) {
    return Buffer.concat([Buffer.alloc(32 - len), raw]);
  }
  return raw;
}

function verifyV5Ecdsa(buf) {
  const regionCount = buf.readUInt32LE(0x44);
  if (regionCount < 2 || regionCount > 16) {
    throw new Error(`Invalid Canon v5/v6 ECDSA regionCount: ${regionCount} (expected 2..16).`);
  }
  if (0x48 + regionCount * 8 > 0x100) {
    throw new Error(`Canon v5/v6 region table overflows header (regionCount=${regionCount}).`);
  }

  const regions = [];
  for (let i = 0; i < regionCount; i++) {
    const offset = buf.readUInt32LE(0x48 + i * 8);
    const size = buf.readUInt32LE(0x4c + i * 8);
    if (offset + size > buf.length) {
      throw new Error(`Canon v5/v6 region #${i} out of bounds: offset=${hex(offset)} size=${hex(size)} fileLen=${hex(buf.length)}.`);
    }
    regions.push({ offset, size });
  }

  const r1 = readSigComponent(buf, 0x68);
  const s1 = readSigComponent(buf, 0x8c);
  const r2 = readSigComponent(buf, 0xb0);
  const s2 = readSigComponent(buf, 0xd4);
  if (!r1 || !s1 || !r2 || !s2) {
    return { digicGen: null, regions, sig1Valid: false, sig2Valid: false };
  }

  const sig1 = Buffer.concat([r1, s1]);
  const sig2 = Buffer.concat([r2, s2]);
  const part1 = Buffer.concat(regions.slice(0, regionCount - 1).map(r => buf.subarray(r.offset, r.offset + r.size)));
  const lastRegion = regions[regionCount - 1];
  const part2 = buf.subarray(lastRegion.offset, lastRegion.offset + lastRegion.size);

  for (const candidate of ECDSA_PUBLIC_KEYS) {
    const v1 = crypto.verify('sha256', part1, { key: candidate.key, dsaEncoding: 'ieee-p1363' }, sig1);
    const v2 = crypto.verify('sha256', part2, { key: candidate.key, dsaEncoding: 'ieee-p1363' }, sig2);
    if (v1 || v2) {
      return { digicGen: candidate.digicGen, regions, sig1Valid: v1, sig2Valid: v2 };
    }
  }

  return { digicGen: null, regions, sig1Valid: false, sig2Valid: false };
}

function parseSingleFirHeader(buf, opts = {}) {
  if (buf.length < 0x120) {
    throw new Error('File too small for Canon .FIR header (< 0x120 bytes).');
  }

  const modelId = buf.readUInt32LE(0x00);
  if (opts.expectedModelId !== undefined && modelId !== opts.expectedModelId) {
    throw new Error(`Child .FIR modelId mismatch: expected ${hex(opts.expectedModelId)}, got ${hex(modelId)}.`);
  }

  const version = readAsciiZ(buf, 0x10, 0x20);
  const storedChecksum = buf.readUInt32LE(0x20);
  const updaterOff = buf.readUInt32LE(0x24);
  const flasherOff = buf.readUInt32LE(0x28);
  const updater2Off = buf.readUInt32LE(0x2c);
  const fwDataOff = buf.readUInt32LE(0x30);
  const updater3Off = buf.readUInt32LE(0x34);
  const totalSize = buf.readUInt32LE(0x38);
  const innerChecksum = buf.readUInt32LE(0x40);
  const fwDataSize = buf.readUInt32LE(0x64);

  if (updaterOff !== 0xb0 && updaterOff !== 0x100) {
    throw new Error(`Unsupported Canon .FIR updaterOff=${hex(updaterOff)} (expected 0xb0 or 0x100).`);
  }
  if (opts.requireV5V6 && updaterOff !== 0x100) {
    throw new Error(`Expected v5/v6 sub-FIR (updaterOff=0x100), got ${hex(updaterOff)}.`);
  }
  if (!isEosModelId(modelId, updaterOff)) {
    throw new Error(`Unsupported Canon modelId=${hex(modelId)} for updaterOff=${hex(updaterOff)}.`);
  }
  if (flasherOff !== 0x120) {
    throw new Error(`Invalid Canon .FIR flasherOff=${hex(flasherOff)} (expected 0x120).`);
  }
  if (totalSize !== buf.length) {
    throw new Error(`Truncated or oversized Canon .FIR: declared totalSize=${totalSize}, actual=${buf.length}.`);
  }
  if (fwDataOff < flasherOff || fwDataOff > buf.length || fwDataOff + fwDataSize !== buf.length) {
    throw new Error(`Invalid Canon .FIR firmware bounds: fwDataOff=${hex(fwDataOff)}, fwDataSize=${hex(fwDataSize)}, total=${hex(buf.length)}.`);
  }

  const isV4 = updaterOff === 0xb0;
  const isXor = isV4 && buf.subarray(0xc0, 0x120).every(b => b === 0);
  const variant = isV4 ? (isXor ? 'v4-xor' : 'v4-aes') : 'v5/v6-ecdsa';

  const flasherHmac = isV4 ? buf.subarray(0x68, 0x7c).toString('hex') : null;
  const fwHmac = isV4 ? buf.subarray(0x88, 0x9c).toString('hex') : null;
  const updaterSize = buf.readUInt32LE(updaterOff);
  const updaterSizeMinus4 = isV4 ? buf.readUInt32LE(0xb4) : null;
  const cryptoIv = isV4 ? buf.readUInt32LE(0xbc) : null;

  // Discover primary & secondary updaters independently, then sort by headerOffset ascending
  const rawUpdaters = [
    {
      slot: 1,
      headerOffset: 0,
      payloadOffset: flasherOff,
      size: updaterSize,
      seed: isV4 ? buf.readUInt32LE(0xbc) : null,
      isXor,
    },
  ];

  const secondaryCandidates = [
    { slot: 2, off: updater2Off },
    { slot: 3, off: updater3Off },
  ];

  for (const cand of secondaryCandidates) {
    if (cand.off === 0xffffffff) continue;
    if (cand.off < flasherOff || cand.off >= fwDataOff || cand.off + 0x120 > fwDataOff) {
      throw new Error(`Canon updater_${cand.slot} offset ${hex(cand.off)} out of flasher bounds [${hex(flasherOff)}..${hex(fwDataOff)}).`);
    }
    const subHdrOff = buf.readUInt32LE(cand.off + 0x24);
    const subFlasherOff = buf.readUInt32LE(cand.off + 0x28);
    if (subHdrOff !== updaterOff || subFlasherOff !== 0x120) {
      throw new Error(`Canon updater_${cand.slot} sub-header mismatch at ${hex(cand.off)}: subHdrOff=${hex(subHdrOff)}, subFlasherOff=${hex(subFlasherOff)}.`);
    }
    const subSize = buf.readUInt32LE(cand.off + subHdrOff);
    const subSeed = subHdrOff === 0xb0 ? buf.readUInt32LE(cand.off + 0xbc) : null;
    rawUpdaters.push({
      slot: cand.slot,
      headerOffset: cand.off,
      payloadOffset: cand.off + subFlasherOff,
      size: subSize,
      seed: subSeed,
      isXor,
    });
  }

  rawUpdaters.sort((a, b) => a.headerOffset - b.headerOffset);
  const updaters = rawUpdaters.map((u, idx) => ({
    slot: u.slot,
    index: idx,
    headerOffset: u.headerOffset,
    payloadOffset: u.payloadOffset,
    size: u.size,
    seed: u.seed,
    isXor: u.isXor,
  }));

  // Validate contiguous non-overlapping updater bounds inside [flasherOff..fwDataOff]
  for (let i = 0; i < updaters.length; i++) {
    const u = updaters[i];
    const payEnd = u.payloadOffset + u.size;
    if (u.payloadOffset < flasherOff || payEnd > fwDataOff) {
      throw new Error(`Canon updater_${u.slot} payload [${hex(u.payloadOffset)}..${hex(payEnd)}) exceeds fwDataOff ${hex(fwDataOff)}.`);
    }
    const expectedNext = i + 1 < updaters.length ? updaters[i + 1].headerOffset : fwDataOff;
    if (payEnd !== expectedNext) {
      throw new Error(`Canon updater_${u.slot} non-contiguous layout: ends at ${hex(payEnd)}, expected ${hex(expectedNext)}.`);
    }
  }

  const calcChecksum = computeGlobalChecksum(buf);
  const checksumOk = calcChecksum === storedChecksum;
  const ecdsa = isV4 ? null : verifyV5Ecdsa(buf);

  return {
    modelId,
    modelName: lookupModelByCode('canon', hex(modelId))?.model || KNOWN_MODELS[modelId] || 'Unknown Canon EOS',
    version,
    variant,
    storedChecksum,
    checksumOk,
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
    updaters,
    ecdsa,
  };
}

function parseV7Bundle(buf) {
  if (buf.length < 0x50) {
    throw new Error('File too small for Canon v7-bundle header (< 0x50 bytes).');
  }
  const embeddedCount = buf.readUInt32LE(0x04);
  if (embeddedCount < 1 || embeddedCount > 8) {
    throw new Error(`Invalid Canon v7-bundle embeddedCount=${embeddedCount} (expected 1..8).`);
  }
  const modelId = buf.readUInt32LE(0x10);
  if (((modelId & 0xffff0000) >>> 0) !== 0x80000000) {
    throw new Error(`Invalid Canon v7-bundle modelId=${hex(modelId)}.`);
  }
  const version = readAsciiZ(buf, 0x14, 0x30);

  const offsets = [];
  for (let i = 0; i < embeddedCount; i++) {
    const off = buf.readUInt32LE(0x30 + i * 4);
    if (i === 0 && off !== 0x50) {
      throw new Error(`Invalid Canon v7-bundle first child offset ${hex(off)} (expected 0x50).`);
    }
    if (off < 0x50 || off >= buf.length) {
      throw new Error(`Canon v7-bundle child #${i} offset ${hex(off)} out of bounds (${hex(buf.length)}).`);
    }
    if (i > 0 && off <= offsets[i - 1]) {
      throw new Error(`Canon v7-bundle child offsets not strictly ascending at #${i}: ${hex(off)} <= ${hex(offsets[i - 1])}.`);
    }
    offsets.push(off);
  }
  for (let i = embeddedCount; i < 8; i++) {
    const unused = buf.readUInt32LE(0x30 + i * 4);
    if (unused !== 0) {
      throw new Error(`Canon v7-bundle unused offset slot #${i} is non-zero (${hex(unused)}).`);
    }
  }

  const children = [];
  for (let i = 0; i < embeddedCount; i++) {
    const offset = offsets[i];
    const end = i + 1 < embeddedCount ? offsets[i + 1] : buf.length;
    const size = end - offset;
    const slice = buf.subarray(offset, end);
    const childHdr = parseSingleFirHeader(slice, { requireV5V6: true, expectedModelId: modelId });
    children.push({
      index: i,
      offset,
      size,
      modelId: childHdr.modelId,
      version: childHdr.version,
      checksumOk: childHdr.checksumOk,
      header: childHdr,
    });
  }

  return {
    modelId,
    modelName: lookupModelByCode('canon', hex(modelId))?.model || KNOWN_MODELS[modelId] || 'Unknown Canon EOS',
    version,
    variant: 'v7-bundle',
    embeddedCount,
    children,
    checksumOk: children.every(c => c.checksumOk),
    updaters: [],
    ecdsa: null,
    totalSize: buf.length,
    updaterOff: 0,
    flasherOff: 0x50,
    fwDataOff: 0,
    fwDataSize: 0,
    storedChecksum: null,
    innerChecksum: null,
    flasherHmac: null,
    fwHmac: null,
    updaterSize: null,
    updaterSizeMinus4: null,
    cryptoIv: null,
  };
}

export function parseHeader(buf) {
  if (!Buffer.isBuffer(buf)) {
    throw new TypeError('parseHeader requires a Buffer.');
  }
  if (buf.length >= 0x50 && buf.readUInt32LE(0x00) === V7_BUNDLE_MAGIC) {
    return parseV7Bundle(buf);
  }
  return parseSingleFirHeader(buf);
}

function requireInputFile(filePath, cmdName) {
  if (typeof filePath !== 'string' || !filePath.trim()) {
    throw new Error(`Missing required input .FIR file path for "${cmdName}".`);
  }
  if (!fs.existsSync(filePath)) {
    throw new Error(`Input file not found: ${filePath}`);
  }
  const st = fs.statSync(filePath);
  if (!st.isFile()) {
    throw new Error(`Expected regular file for "${cmdName}", got: ${filePath}`);
  }
}

export function cmdInfo(filePath) {
  requireInputFile(filePath, 'info');
  const buf = fs.readFileSync(filePath);
  const hdr = parseHeader(buf);

  console.log('=== CANON EOS .FIR FIRMWARE INSPECTOR ===');
  console.log(`File                  : ${path.resolve(filePath)} (${buf.length} bytes / ${hex(buf.length)})`);
  console.log(`Model ID              : ${hex(hdr.modelId)} (${hdr.modelName})`);
  console.log(`Version               : ${hdr.version}`);
  console.log(`Variant               : ${hdr.variant}`);
  console.log(`SHA-256 (file)        : ${sha256Hex(buf)}`);

  if (hdr.variant === 'v7-bundle') {
    console.log(`Embedded Sub-FIRs     : ${hdr.embeddedCount}  [all ~sum32 ${hdr.checksumOk ? 'MATCH' : 'MISMATCH'}]`);
    for (const c of hdr.children) {
      const ec = c.header.ecdsa;
      const ecStr = ec && ec.digicGen
        ? `ECDSA DIGIC ${ec.digicGen} sig1=${ec.sig1Valid ? 'OK' : 'FAIL'} sig2=${ec.sig2Valid ? 'OK' : 'FAIL'}`
        : 'ECDSA unknown/newer key';
      console.log(`  embedded_${String(c.index).padStart(2, '0')}.fir   : offset=${hex(c.offset)}  size=${hex(c.size)} (${c.size} bytes)  ver=${c.version}  [~sum32 ${c.checksumOk ? 'MATCH' : 'MISMATCH'}]  (${ecStr})`);
    }
    console.log('Support Status        : READ-ONLY (v7-bundle info/unpack supported — AES payloads use device-private keys)');
    return;
  }

  const calcChecksum = computeGlobalChecksum(buf);
  const sizeOk = hdr.totalSize === buf.length && (hdr.fwDataOff + hdr.fwDataSize) === buf.length;
  console.log(`Global Checksum @0x20 : stored=${hex(hdr.storedChecksum)}  calc=${hex(calcChecksum)}  [${hdr.checksumOk ? 'MATCH' : 'MISMATCH'}]`);
  console.log(`Declared Size @0x38   : ${hdr.totalSize} bytes  [${sizeOk ? 'OK' : 'MISMATCH'}]`);
  console.log(`Updaters              : ${hdr.updaters.length} (${hdr.updaters.length === 1 ? 'Single-DIGIC' : hdr.updaters.length === 2 ? 'Dual-DIGIC' : 'Triple-DIGIC'})`);
  for (const u of hdr.updaters) {
    const seedPart = u.seed !== null ? `  seed=${hex(u.seed)}` : '';
    console.log(`  updater_${u.slot}           : hdr=${hex(u.headerOffset)}  payload=${hex(u.payloadOffset)}  size=${hex(u.size)} (${u.size} bytes)${seedPart}`);
  }
  console.log(`Flasher Section       : offset=${hex(hdr.flasherOff)}  size=${hex(hdr.fwDataOff - hdr.flasherOff)} (${hdr.fwDataOff - hdr.flasherOff} bytes)`);
  console.log(`Firmware Data Section : offset=${hex(hdr.fwDataOff)}  size=${hex(hdr.fwDataSize)} (${hdr.fwDataSize} bytes)`);
  if (hdr.flasherHmac !== null) console.log(`HMAC-SHA1 (flasher)   : ${hdr.flasherHmac}`);
  if (hdr.fwHmac !== null) console.log(`HMAC-SHA1 (firmware)  : ${hdr.fwHmac}`);
  if (hdr.cryptoIv !== null) console.log(`Updater IV @0xbc      : ${hex(hdr.cryptoIv)}`);
  if (hdr.ecdsa) {
    const genLabel = hdr.ecdsa.digicGen ? `DIGIC ${hdr.ecdsa.digicGen} (secp256r1)` : 'unknown/newer key (secp256r1)';
    console.log(`ECDSA P-256 Verify    : ${genLabel}  regions=${hdr.ecdsa.regions.length}  sig1=${hdr.ecdsa.sig1Valid ? 'VALID' : 'UNVERIFIED'}  sig2=${hdr.ecdsa.sig2Valid ? 'VALID' : 'UNVERIFIED'}`);
  }
  if (hdr.variant === 'v4-xor') {
    console.log('Support Status        : READ-ONLY (v4-XOR updater decrypt/unpack supported; firmware_data remains AES-encrypted)');
  } else {
    console.log(`Support Status        : READ-ONLY (${hdr.variant} info/unpack supported — payload decryption & CFW not included)`);
  }
}

export function cmdUnpack(inPath, outDir) {
  requireInputFile(inPath, 'unpack');
  if (typeof outDir !== 'string' || !outDir.trim()) {
    throw new Error('Invalid output directory for "unpack".');
  }
  const buf = fs.readFileSync(inPath);
  const hdr = parseHeader(buf);
  fs.mkdirSync(outDir, { recursive: true });

  if (hdr.variant === 'v7-bundle') {
    const headerFile = 'header_0x000.bin';
    fs.writeFileSync(path.join(outDir, headerFile), buf.subarray(0, 0x50));
    const sections = [{ name: headerFile, offset: 0, size: 0x50 }];
    const childrenMeta = [];
    for (const c of hdr.children) {
      if (!c.checksumOk) {
        throw new Error(`Canon v7-bundle child #${c.index} failed ~sum32 checksum verification.`);
      }
      const childFile = `embedded_${String(c.index).padStart(2, '0')}.fir`;
      fs.writeFileSync(path.join(outDir, childFile), buf.subarray(c.offset, c.offset + c.size));
      sections.push({ name: childFile, offset: c.offset, size: c.size });
      childrenMeta.push({
        index: c.index,
        file: childFile,
        offset: c.offset,
        size: c.size,
        modelIdHex: hex(c.modelId),
        version: c.version,
        checksumMatch: c.checksumOk,
      });
    }
    const manifest = {
      source: path.basename(inPath),
      sha256: sha256Hex(buf),
      modelIdHex: hex(hdr.modelId),
      modelName: hdr.modelName,
      version: hdr.version,
      variant: hdr.variant,
      checksumMatch: hdr.checksumOk,
      sections,
      children: childrenMeta,
    };
    fs.writeFileSync(path.join(outDir, 'canon_manifest.json'), JSON.stringify(manifest, null, 2));
    console.log(`Unpacked v7-bundle (${sections.length} sections) to: ${path.resolve(outDir)}`);
    return;
  }

  const headerFile = 'header_0x000.bin';
  fs.writeFileSync(path.join(outDir, headerFile), buf.subarray(0, hdr.flasherOff));
  const sections = [{ name: headerFile, offset: 0, size: hdr.flasherOff }];

  const decryptedUpdaters = [];
  if (hdr.updaters.length === 1) {
    const u = hdr.updaters[0];
    const flasherFile = 'flasher_1.enc';
    fs.writeFileSync(path.join(outDir, flasherFile), buf.subarray(u.payloadOffset, u.payloadOffset + u.size));
    sections.push({ name: flasherFile, offset: u.payloadOffset, size: u.size });
  } else {
    for (const u of hdr.updaters) {
      if (u.slot > 1) {
        const subHdrFile = `flasher_${u.slot}_hdr.bin`;
        const subHdrSize = u.payloadOffset - u.headerOffset;
        fs.writeFileSync(path.join(outDir, subHdrFile), buf.subarray(u.headerOffset, u.payloadOffset));
        sections.push({ name: subHdrFile, offset: u.headerOffset, size: subHdrSize });
      }
      const flasherFile = `flasher_${u.slot}.enc`;
      fs.writeFileSync(path.join(outDir, flasherFile), buf.subarray(u.payloadOffset, u.payloadOffset + u.size));
      sections.push({ name: flasherFile, offset: u.payloadOffset, size: u.size });
    }
  }

  if (hdr.variant === 'v4-xor') {
    for (const u of hdr.updaters) {
      const dec = xorDecodeV4(buf, u.payloadOffset, u.size, u.seed);
      const ver = verifyPlaintextUpdater(dec);
      if (!ver.ok) {
        throw new Error(`Canon v4-XOR updater_${u.slot} failed plaintext magic verification (expected DryOS "gaonisoy" or VxWorks "Copyrigh").`);
      }
      const decFile = `updater_${u.slot}_dec.bin`;
      fs.writeFileSync(path.join(outDir, decFile), dec);
      decryptedUpdaters.push({
        slot: u.slot,
        name: decFile,
        offset: u.payloadOffset,
        size: u.size,
        os: ver.os,
      });
    }
  }

  const fwFile = 'firmware_data.enc';
  fs.writeFileSync(path.join(outDir, fwFile), buf.subarray(hdr.fwDataOff, hdr.fwDataOff + hdr.fwDataSize));
  sections.push({ name: fwFile, offset: hdr.fwDataOff, size: hdr.fwDataSize });

  const manifest = {
    source: path.basename(inPath),
    sha256: sha256Hex(buf),
    modelIdHex: hex(hdr.modelId),
    modelName: hdr.modelName,
    version: hdr.version,
    variant: hdr.variant,
    checksumMatch: hdr.checksumOk,
    sections,
  };
  if (decryptedUpdaters.length > 0) {
    manifest.decryptedUpdaters = decryptedUpdaters;
  }
  fs.writeFileSync(path.join(outDir, 'canon_manifest.json'), JSON.stringify(manifest, null, 2));
  const decNote = decryptedUpdaters.length > 0 ? ` + ${decryptedUpdaters.length} decrypted v4-XOR updater(s)` : '';
  console.log(`Unpacked ${sections.length} raw Canon .FIR sections${decNote} to: ${path.resolve(outDir)}`);
}

export function cmdDecrypt(inPath, outPathOrDir) {
  requireInputFile(inPath, 'decrypt');
  if (typeof outPathOrDir !== 'string' || !outPathOrDir.trim()) {
    throw new Error('Missing required output path or directory for "decrypt".');
  }

  const buf = fs.readFileSync(inPath);
  const hdr = parseHeader(buf);

  if (hdr.variant === 'v7-bundle') {
    if (!hdr.checksumOk) {
      throw new Error('Canon v7-bundle child ~sum32 checksum mismatch; aborting decrypt.');
    }
    throw new Error('Canon v7-bundle payloads are AES-encrypted with device-private keys not publicly distributed; read-only info/unpack only.');
  }

  const calcChecksum = computeGlobalChecksum(buf);
  if (calcChecksum !== hdr.storedChecksum) {
    throw new Error(`Canon .FIR global ~sum32 checksum mismatch: stored=${hex(hdr.storedChecksum)}, calc=${hex(calcChecksum)}.`);
  }

  if (hdr.variant !== 'v4-xor') {
    throw new Error(`Canon ${hdr.variant} payloads are AES-encrypted with device-private keys not publicly distributed; read-only info/unpack only.`);
  }

  const decoded = hdr.updaters.map(u => {
    const dec = xorDecodeV4(buf, u.payloadOffset, u.size, u.seed);
    const ver = verifyPlaintextUpdater(dec);
    if (!ver.ok) {
      throw new Error(`Canon v4-XOR updater_${u.slot} failed plaintext magic verification (expected DryOS "gaonisoy" or VxWorks "Copyrigh").`);
    }
    return { slot: u.slot, os: ver.os, dec };
  });

  const targetIsSingleFile =
    decoded.length === 1 &&
    outPathOrDir.toLowerCase().endsWith('.bin') &&
    !(fs.existsSync(outPathOrDir) && fs.statSync(outPathOrDir).isDirectory());

  if (targetIsSingleFile) {
    fs.mkdirSync(path.dirname(path.resolve(outPathOrDir)), { recursive: true });
    fs.writeFileSync(outPathOrDir, decoded[0].dec);
    console.log(`Decrypted Canon v4-XOR updater_1 (${decoded[0].os}, ${decoded[0].dec.length} bytes) to: ${path.resolve(outPathOrDir)}`);
  } else {
    fs.mkdirSync(outPathOrDir, { recursive: true });
    for (const item of decoded) {
      const outFile = path.join(outPathOrDir, `updater_${item.slot}_dec.bin`);
      fs.writeFileSync(outFile, item.dec);
      console.log(`Decrypted Canon v4-XOR updater_${item.slot} (${item.os}, ${item.dec.length} bytes) to: ${path.resolve(outFile)}`);
    }
  }
}

export function run(cmd, [a1, a2], _opts) {
  if (cmd === 'info') {
    cmdInfo(a1);
  } else if (cmd === 'unpack') {
    cmdUnpack(a1, a2 === undefined ? 'canon_unpacked' : a2);
  } else if (cmd === 'decrypt') {
    cmdDecrypt(a1, a2);
  } else if (['encrypt', 'repack', 'reseal', 'wrap-elf', 'patch', 'write'].includes(cmd)) {
    throw new Error(`Canon support is strictly read-only; "${cmd}" is not supported (no write/encrypt/repack paths).`);
  } else {
    throw new Error(`Unknown Canon command: ${cmd}. Supported: info, unpack, decrypt`);
  }
}
