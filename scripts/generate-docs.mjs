#!/usr/bin/env node
/**
 * generate-docs.mjs — Single-source-of-truth documentation generator for open-camera-firmware.
 *
 * Reads models.json, validates schema & uniqueness, computes all statistics,
 * updates auto-generated sections in README.md, and generates SUPPORTED_CAMERAS.md.
 *
 * Usage:
 *   node scripts/generate-docs.mjs          # Write README.md & SUPPORTED_CAMERAS.md
 *   node scripts/generate-docs.mjs --check  # Verify files are up-to-date (exit 1 if stale)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const MODELS_PATH = path.join(ROOT, 'models.json');
const README_PATH = path.join(ROOT, 'README.md');
const SUPPORTED_PATH = path.join(ROOT, 'SUPPORTED_CAMERAS.md');

const CHECK_MODE = process.argv.includes('--check');

const VALID_SUPPORT = new Set(['CFW-FULL', 'READ-ONLY', 'PLAINTEXT']);

const BRAND_ORDER = ['lumix', 'leica', 'fujifilm', 'nikon', 'canon'];

const BRAND_META = {
  lumix: {
    title: 'Panasonic Lumix',
    anchor: 'panasonic-lumix',
    formats: '`UPD` (`encMode=1/2/3`, Raw M4/3)',
  },
  leica: {
    title: 'Leica',
    anchor: 'leica',
    formats: 'Panasonic-OEM `UPD` (`encMode=1`, `.quf`)',
  },
  fujifilm: {
    title: 'Fujifilm',
    anchor: 'fujifilm',
    formats: '`.DAT` (Type 3/4/5/6/7/8 + `LENGTH=`)',
  },
  nikon: {
    title: 'Nikon',
    anchor: 'nikon',
    formats: '`.bin` (XOR + `nkpack`)',
  },
  canon: {
    title: 'Canon',
    anchor: 'canon',
    formats: '`.FIR` (`0x120` header, `~sum32`, HMAC-SHA1)',
  },
};

const GROUPS = {
  lumix: [
    {
      id: 'm43',
      title: 'Micro Four Thirds — M4/3',
      subtitle: '<code>encMode=2</code> AES-128-CBC &amp; Raw 34-byte Framed',
      columns: ['Model', 'SoC / CPU', 'Firmware Tested', 'Partitions', 'SDRAM VMA (auto)', 'Roundtrip SHA-256', 'Companion Repo'],
      align: [':---', ':---', ':---', ':---:', ':---', ':---', ':---'],
      renderRow: (m, owner) => [
        formatModelName(m),
        m.soc,
        formatFirmware(m.firmware),
        String(m.partitions),
        formatCode(m.vma),
        `**${m.verification}**`,
        formatRepo(m.repo, owner),
      ],
    },
    {
      id: 'tz',
      title: 'Travel Zoom — TZ / ZS Series',
      subtitle: '<code>encMode=1</code> MT19937',
      columns: ['Model', 'SoC / CPU', 'Firmware Tested', 'Partitions', 'SDRAM VMA (auto)', 'Roundtrip SHA-256', 'Companion Repo'],
      align: [':---', ':---', ':---', ':---:', ':---', ':---', ':---'],
      renderRow: (m, owner) => [
        formatModelName(m),
        m.soc,
        formatFirmware(m.firmware),
        String(m.partitions),
        formatCode(m.vma),
        `**${m.verification}**`,
        formatRepo(m.repo, owner),
      ],
    },
    {
      id: 'enthusiast',
      title: 'Enthusiast &amp; Bridge — LX / FZ Series',
      subtitle: '<code>encMode=1</code> MT19937',
      columns: ['Model', 'SoC / CPU', 'Firmware Tested', 'Partitions', 'SDRAM VMA (auto)', 'Roundtrip SHA-256', 'Companion Repo'],
      align: [':---', ':---', ':---', ':---:', ':---', ':---', ':---'],
      renderRow: (m, owner) => [
        formatModelName(m),
        m.soc,
        formatFirmware(m.firmware),
        String(m.partitions),
        formatCode(m.vma),
        `**${m.verification}**`,
        formatRepo(m.repo, owner),
      ],
    },
    {
      id: 'rugged',
      title: 'Rugged — FT / TS Series',
      subtitle: '<code>encMode=1</code> MT19937',
      columns: ['Model', 'SoC / CPU', 'Firmware Tested', 'Partitions', 'SDRAM VMA (auto)', 'Roundtrip SHA-256', 'Companion Repo'],
      align: [':---', ':---', ':---', ':---:', ':---', ':---', ':---'],
      renderRow: (m, owner) => [
        formatModelName(m),
        m.soc,
        formatFirmware(m.firmware),
        String(m.partitions),
        formatCode(m.vma),
        `**${m.verification}**`,
        formatRepo(m.repo, owner),
      ],
    },
    {
      id: 'compact',
      title: 'Compact — FS / FX / FH / FP / LS / S / ZX Series',
      subtitle: '<code>encMode=1</code> MT19937',
      columns: ['Model', 'SoC / CPU', 'Firmware Tested', 'Partitions', 'SDRAM VMA (auto)', 'Roundtrip SHA-256', 'Companion Repo'],
      align: [':---', ':---', ':---', ':---:', ':---', ':---', ':---'],
      renderRow: (m, owner) => [
        formatModelName(m),
        m.soc,
        formatFirmware(m.firmware),
        String(m.partitions),
        formatCode(m.vma),
        `**${m.verification}**`,
        formatRepo(m.repo, owner),
      ],
    },
    {
      id: 'encmode3',
      title: 'Partial Support — <code>encMode=3 / hashMode=3</code> Read-Only, NO CFW',
      subtitle: '5-round AES-128-CBC decryption, ECDSA P-256 protected',
      intro: [
        '`open-camera-firmware.mjs` (`info` and `unpack`) verifies the outer CRC-32 (`@0x040`) and parses the unencrypted container header (`"panasonic"` @ `0x200`, 64-byte **ECDSA P-256** signature @ `0x220`, inner `UPD\\0` @ `0x2A0`, and 92-byte partition entries @ `0x2EC` containing each partition\'s 32-byte plaintext `SHA-256` and 16-byte `IV`).',
        '',
        'If you have recovered your own camera\'s 16-byte resident AES key (e.g., read-only from RAM via vendor USB service mode — see [flickering-star/lumix-firmware-research](https://github.com/flickering-star/lumix-firmware-research) and [gavenomix/lumix-gx8-usb-service](https://github.com/gavenomix/lumix-gx8-usb-service)), pass `--key <32-hex>` to `unpack` to decrypt every `flg=3` partition using **5-round AES-128-CBC** (per-entry 16-byte IV) and verify each plaintext `SHA-256` digest offline:',
        '',
        '```bash',
        'node open-camera-firmware.mjs unpack GX80_V13.bin ./decrypted_v13 --key <32-hex-key>',
        '```',
        '',
        'Keys indexed in [`keys.json`](./keys.json) (currently **DMC-GM1**, **DMC-GM5**) are looked up automatically when `--key` is omitted. The ECDSA P-256 signature still blocks custom flashing (read-only analysis only).',
      ].join('\n'),
      outro: [
        '*(Other 2013+ Lumix models in the same `encMode=3` generation — such as **GH3, GH4, LX100, TZ60/ZS40, TZ70/ZS50, FT5, FZ80, FZ300, FZ1000, LX10, TZ100, TZ200**, etc. — share this layout.)*',
        '',
        '**Help Unlock `encMode=3` (Hardware / Bootloader Dump Needed):**',
        'If you own an `encMode=3` camera (or donor board) and can pull a raw **SPI NOR flash / NAND / bootloader dump** (e.g. via SOIC-8 clip + **CH341A** / Raspberry Pi SPI, or UART/JTAG service pads), open a GitHub Issue or PR with your camera model, hardware setup, and dump details so we can reverse-engineer the bootloader key schedule together.',
      ].join('\n'),
      columns: ['Model', 'Firmware Tested', 'Partitions', 'Support Level', 'Companion Repo'],
      align: [':---', ':---', ':---', ':---', ':---'],
      renderRow: (m, owner) => [
        formatModelName(m),
        formatFirmware(m.firmware),
        String(m.partitions),
        m.verification,
        formatRepo(m.repo, owner),
      ],
    },
    {
      id: 'oem-non-upd',
      title: 'Non-UPD / OEM Plaintext Firmware (Read-Only)',
      subtitle: 'Sanyo/Xacti MIPS32 Raw Flash &amp; Pre-UPD Plaintext Images',
      intro: 'These Lumix compact/bridge models use plaintext OEM firmware images (e.g. Sanyo/Xacti MIPS32 raw flash `.elf`/`firmware.bin`) rather than the Panasonic `UPD\\0` container, and are directly readable for Ghidra reverse engineering.',
      columns: ['Model', 'SoC / CPU', 'Firmware Tested', 'Support Level', 'Notes / Decompilation', 'Companion Repo'],
      align: [':---', ':---', ':---', ':---', ':---', ':---'],
      renderRow: (m, owner) => [
        formatModelName(m),
        m.soc,
        formatFirmware(m.firmware),
        `\`${m.support}\``,
        m.verification,
        formatRepo(m.repo, owner),
      ],
    },
  ],
  leica: [
    {
      id: 'oem-upd',
      title: 'Rebadged Venus Engine — D-Lux / V-Lux',
      subtitle: '<code>encMode=1</code> MT19937 (CFW-FULL)',
      columns: ['Model', 'SoC / CPU', 'Firmware Tested', 'Partitions', 'SDRAM VMA (auto)', 'Roundtrip SHA-256', 'Companion Repo'],
      align: [':---', ':---', ':---', ':---:', ':---', ':---', ':---'],
      renderRow: (m, owner) => [
        formatModelName(m),
        m.soc,
        formatFirmware(m.firmware),
        String(m.partitions),
        formatCode(m.vma),
        `**${m.verification}**`,
        formatRepo(m.repo, owner),
      ],
    },
    {
      id: 'quf',
      title: 'Maestro II (<code>.quf</code>) — Read-Only, NO CFW',
      subtitle: 'XOR <code>0xFF</code> Panasonic-OEM <code>UPD</code>',
      columns: ['Model', 'SoC / CPU', 'Firmware Tested', 'Partitions', 'Support Level', 'Companion Repo'],
      align: [':---', ':---', ':---', ':---', ':---', ':---'],
      renderRow: (m, owner) => [
        formatModelName(m),
        m.soc,
        formatFirmware(m.firmware),
        String(m.partitions),
        m.verification,
        formatRepo(m.repo, owner),
      ],
    },
  ],
  fujifilm: [
    {
      id: 'cfw-full',
      title: 'CFW-FULL — Type 3 / 4 / 5 / 6',
      subtitle: '<code>XOR 0xFF</code> + Method-4 LZSS / Type 3 Raw',
      columns: ['Model', 'Processor', 'Firmware Tested', 'Type', 'Streams', 'Verification', 'Companion Repo'],
      align: [':---', ':---', ':---', ':---:', ':---', ':---', ':---'],
      renderRow: (m, owner) => [
        formatModelName(m),
        m.soc || '—',
        formatFujifilmFirmware(m.firmware),
        m.container,
        m.streams,
        m.verification,
        formatRepo(m.repo, owner),
      ],
    },
    {
      id: 'read-only',
      title: 'Fujifilm READ-ONLY',
      subtitle: 'Type 6 XP5 / Type 7 / Type 8 ECDSA P-256',
      columns: ['Model', 'Processor', 'Firmware Tested', 'Type', 'Streams', 'Signing / Protection', 'Companion Repo'],
      align: [':---', ':---', ':---', ':---:', ':---', ':---', ':---'],
      renderRow: (m, owner) => [
        formatModelName(m),
        m.soc || '—',
        formatFujifilmFirmware(m.firmware),
        m.container,
        m.streams,
        m.verification,
        formatRepo(m.repo, owner),
      ],
    },
    {
      id: 'plaintext-length',
      title: 'Fujifilm Entry-Level — Plaintext ASCII <code>LENGTH=</code> Container',
      subtitle: 'Unencrypted multi-section container',
      intro: 'These Bayer-sensor Fujifilm bodies use a multi-section plaintext container with `0x100`-aligned `LENGTH=...` / `CHECKSUM=...` ASCII headers and 32-bit byte-sum verification (fully supported by `open-camera-firmware.mjs info` and `unpack`).',
      columns: ['Model', 'Firmware Tested', 'Container Format', 'Checksum', 'Support Level', 'Companion Repo'],
      align: [':---', ':---', ':---', ':---', ':---', ':---'],
      renderRow: (m, owner) => [
        formatModelName(m),
        formatFujifilmFirmware(m.firmware),
        formatCode(m.container),
        m.verification,
        formatCode(m.supportDetail || 'info / unpack'),
        formatRepo(m.repo, owner),
      ],
    },
  ],
  nikon: [
    {
      id: 'nkpack',
      title: 'Nikon DSLR &amp; COOLPIX A — XOR + <code>nkpack</code> Container',
      subtitle: 'CFW-FULL',
      intro: 'All Nikon models below use the XOR-encrypted `nkpack` container format, with full `info` / `decrypt` / `unpack` / `repack` / `encrypt` support and **100% Bit-for-Bit** roundtrip verification.',
      columns: ['Model', 'SoC / CPU', 'Container', 'Support Level', 'Roundtrip SHA-256', 'Companion Repo'],
      align: [':---', ':---', ':---', ':---', ':---', ':---'],
      renderRow: (m, owner) => [
        formatModelName(m),
        m.soc,
        formatContainer(m.container),
        `\`${m.support}\``,
        `**${m.verification}**`,
        formatRepo(m.repo, owner),
      ],
    },
    {
      id: 'gen2',
      title: 'Nikon DSLR — Gen 2 Container',
      subtitle: 'CFW-FULL (<code>0x20</code> SHA-1 + XOR + <code>nkpack</code>)',
      intro: 'These models use the Gen 2 container (`0x20` header + `0x20` spaces + 3-table XOR `@0x40`). `header[0:20]` is SHA-1 of the decrypted container followed by the 8-byte model key in [`keys.json`](./keys.json). `repack` recomputes that digest. `header[20:32]` is copied unchanged.',
      columns: ['Model', 'SoC / CPU', 'Container', 'Support Level', 'Roundtrip SHA-256', 'Companion Repo'],
      align: [':---', ':---', ':---', ':---', ':---', ':---'],
      renderRow: (m, owner) => [
        formatModelName(m),
        m.soc,
        formatContainer(m.container),
        `\`${m.support}\``,
        `**${m.verification}**`,
        formatRepo(m.repo, owner),
      ],
    },
    {
      id: 'gen2-readonly',
      title: 'Nikon EXPEED 5 / 6 / 7 DSLR &amp; Nikon Z — Gen 2 Container',
      subtitle: 'READ-ONLY (<code>0x20</code> Digest + <code>0x20</code> Spaces + XOR + <code>nkpack</code>)',
      intro: 'These EXPEED 5/6/7 DSLR and Nikon Z models use the Gen 2 container (`0x20` header digest + `0x20` spaces + 3-table XOR `@0x40`), with full `info` / `decrypt` / `unpack` support and CRC-16 verification (**READ-ONLY — NO CFW**, as `0x00..0x20` header digest is unverified for re-signing).',
      columns: ['Model', 'SoC / CPU', 'Container', 'Support Level', 'Verification', 'Companion Repo'],
      align: [':---', ':---', ':---', ':---', ':---', ':---'],
      renderRow: (m, owner) => [
        formatModelName(m),
        m.soc,
        formatContainer(m.container),
        `\`${m.support}\``,
        m.verification,
        formatRepo(m.repo, owner),
      ],
    },
  ],
  canon: [
    {
      id: 'eos-fir',
      title: 'Canon EOS — DIGIC <code>.FIR</code> Container',
      subtitle: 'READ-ONLY (<code>0x120</code> header, <code>~sum32</code> verified, HMAC-SHA1)',
      intro: 'These Canon EOS models use the `0x120`-byte DIGIC `.FIR` container with global `~sum32` checksum verification (`@0x20`), flasher/firmware HMAC-SHA1 blocks (`@0x68` / `@0x88`), and encrypted payloads (**READ-ONLY `info`/`unpack` — NO CFW**).',
      columns: ['Model', 'SoC / CPU', 'Firmware Tested', 'Support Level', 'Verification', 'Companion Repo'],
      align: [':---', ':---', ':---', ':---:', ':---', ':---'],
      renderRow: (m, owner) => [
        formatModelName(m),
        m.soc,
        formatFirmware(m.firmware),
        `\`${m.support}\``,
        m.verification,
        formatRepo(m.repo, owner),
      ],
    },
  ],
};

function formatModelName(m) {
  return m.note ? `**${m.model}** *(${m.note})*` : `**${m.model}**`;
}

function formatCode(val) {
  if (!val) return '—';
  return `\`${val}\``;
}

function formatFirmware(fw) {
  if (Array.isArray(fw)) return fw.map((f) => `\`${f}\``).join(', ');
  if (!fw) return '—';
  return `\`${fw}\``;
}

function formatFujifilmFirmware(fw) {
  if (!fw) return '—';
  const m = fw.match(/^(\S+)\s+(\(.+\))$/);
  if (m) return `\`${m[1]}\` ${m[2]}`;
  return `\`${fw}\``;
}

function formatContainer(c) {
  if (!c) return '—';
  return c.replace(/nkpack/g, '`nkpack`');
}

function formatRepo(repo, owner) {
  if (!repo) return '—';
  return `[${repo}](https://github.com/${owner}/${repo})`;
}

function validateModels(data) {
  const errors = [];
  if (!data || typeof data !== 'object') {
    throw new Error('models.json must be a JSON object.');
  }
  if (data.schemaVersion !== 1) {
    errors.push(`schemaVersion must be 1 (got ${data.schemaVersion})`);
  }
  if (!data.githubOwner || typeof data.githubOwner !== 'string') {
    errors.push('githubOwner must be a non-empty string');
  }
  if (!Array.isArray(data.models) || data.models.length === 0) {
    errors.push('models must be a non-empty array');
  }

  const seenIds = new Set();
  const validGroupsByBrand = Object.fromEntries(
    Object.entries(GROUPS).map(([b, gs]) => [b, new Set(gs.map((g) => g.id))])
  );

  for (let i = 0; i < (data.models || []).length; i++) {
    const m = data.models[i];
    const ctx = `models[${i}] (${m?.id || m?.model || 'unknown'})`;

    if (!m.id || typeof m.id !== 'string' || !/^[a-z0-9-]+$/.test(m.id)) {
      errors.push(`${ctx}: invalid id "${m.id}" (use lowercase a-z, 0-9, -)`);
    } else if (seenIds.has(m.id)) {
      errors.push(`${ctx}: duplicate id "${m.id}"`);
    } else {
      seenIds.add(m.id);
    }

    if (!BRAND_META[m.brand]) {
      errors.push(`${ctx}: unknown brand "${m.brand}"`);
    } else if (!validGroupsByBrand[m.brand].has(m.group)) {
      errors.push(`${ctx}: unknown group "${m.group}" for brand "${m.brand}"`);
    }

    if (!m.model || typeof m.model !== 'string') {
      errors.push(`${ctx}: missing model name`);
    }
    if (!VALID_SUPPORT.has(m.support)) {
      errors.push(`${ctx}: invalid support "${m.support}" (expected CFW-FULL | READ-ONLY | PLAINTEXT)`);
    }
    if (!m.verification || typeof m.verification !== 'string') {
      errors.push(`${ctx}: missing verification string`);
    }
    if (m.repo !== null && (typeof m.repo !== 'string' || m.repo.includes('/') || m.repo.includes(' '))) {
      errors.push(`${ctx}: repo must be a plain repo name (no slashes/spaces) or null (got "${m.repo}")`);
    }
  }

  if (errors.length > 0) {
    throw new Error(`models.json validation failed:\n  - ${errors.join('\n  - ')}`);
  }
}

function computeStats(models) {
  const byBrand = {};
  for (const b of BRAND_ORDER) {
    byBrand[b] = { total: 0, repos: 0, cfwFull: 0, readOnly: 0, plaintext: 0 };
  }
  let totalModels = 0;
  let totalRepos = 0;

  for (const m of models) {
    const s = byBrand[m.brand];
    s.total++;
    totalModels++;
    if (m.repo) {
      s.repos++;
      totalRepos++;
    }
    if (m.support === 'CFW-FULL') s.cfwFull++;
    else if (m.support === 'READ-ONLY') s.readOnly++;
    else if (m.support === 'PLAINTEXT') s.plaintext++;
  }
  return { byBrand, totalModels, totalRepos };
}

function formatBrandBreakdown(byBrand, field) {
  // Match order: Fujifilm + Leica + Lumix + Nikon or BRAND_ORDER
  return BRAND_ORDER.map((b) => `${byBrand[b][field]} ${BRAND_META[b].title.replace('Panasonic ', '')}`).join(' + ');
}

function renderTable(columns, align, rows) {
  const header = `| ${columns.join(' | ')} |`;
  const sep = `| ${align.join(' | ')} |`;
  const body = rows.map((r) => `| ${r.join(' | ')} |`).join('\n');
  return `${header}\n${sep}\n${body}`;
}

function renderStatsBlock(data, stats) {
  const { byBrand, totalModels, totalRepos } = stats;
  const modelsBreak = formatBrandBreakdown(byBrand, 'total');
  const reposBreak = formatBrandBreakdown(byBrand, 'repos');
  const totalCfwFull = BRAND_ORDER.reduce((a, b) => a + byBrand[b].cfwFull, 0);
  const totalReadOnly = BRAND_ORDER.reduce((a, b) => a + byBrand[b].readOnly, 0);
  const totalPlaintext = BRAND_ORDER.reduce((a, b) => a + byBrand[b].plaintext, 0);

  const supportParts = [`**${totalCfwFull} CFW-FULL**`, `**${totalReadOnly} Read-Only**`];
  if (totalPlaintext > 0) supportParts.push(`**${totalPlaintext} Plaintext**`);

  const navLinks = BRAND_ORDER.map(
    (b) => `[${BRAND_META[b].title} (${byBrand[b].total})](./SUPPORTED_CAMERAS.md#${BRAND_META[b].anchor})`
  ).join(' · ');

  return [
    '| Verified Cameras | Support Breakdown | Companion Repos | Decompiled C Functions | Brands & Formats Supported |',
    '| :---: | :---: | :---: | :---: | :---: |',
    `| **${totalModels}** *(${modelsBreak})* | ${supportParts.join(' · ')} | **${totalRepos}** *(${reposBreak})* | **${data.ghidraFunctionsSummary}** *(Ghidra 12.2)* | Lumix/Leica \`UPD\` (\`encMode=1/2/3\`, Raw M4/3) · Fujifilm \`.DAT\` (Type 3/4/5/6/7/8 + \`LENGTH=\`) · Nikon \`.bin\` (XOR + \`nkpack\`) |`,
    '',
    `**Navigation:** ${navLinks} · [Full Matrix](./SUPPORTED_CAMERAS.md) · [Architecture](#modular-architecture) · [Quick Start](#quick-start) · [Crypto Specs](#how-panasonic-upd-mode-2-works)`,
  ].join('\n');
}

function renderCompatSummaryBlock(stats) {
  const { byBrand, totalModels, totalRepos } = stats;
  const rows = BRAND_ORDER.map((b) => {
    const s = byBrand[b];
    const meta = BRAND_META[b];
    return [
      `[**${meta.title}**](./SUPPORTED_CAMERAS.md#${meta.anchor})`,
      String(s.total),
      s.cfwFull ? `**${s.cfwFull}**` : '0',
      s.readOnly ? String(s.readOnly) : '0',
      s.plaintext ? String(s.plaintext) : '0',
      String(s.repos),
      meta.formats,
    ];
  });

  rows.push([
    '[**All Brands (Full Matrix)**](./SUPPORTED_CAMERAS.md)',
    `**${totalModels}**`,
    `**${BRAND_ORDER.reduce((a, b) => a + byBrand[b].cfwFull, 0)}**`,
    `**${BRAND_ORDER.reduce((a, b) => a + byBrand[b].readOnly, 0)}**`,
    `**${BRAND_ORDER.reduce((a, b) => a + byBrand[b].plaintext, 0)}**`,
    `**${totalRepos}**`,
    'See [SUPPORTED_CAMERAS.md](./SUPPORTED_CAMERAS.md) for every model & companion repo',
  ]);

  return [
    `## Supported Cameras (${totalModels} Verified Models)`,
    '',
    `> Full per-model compatibility tables, SDRAM VMA addresses, firmware versions, and companion repositories are maintained in **[SUPPORTED_CAMERAS.md](./SUPPORTED_CAMERAS.md)** (auto-generated from [\`models.json\`](./models.json)).`,
    '',
    renderTable(
      ['Brand', 'Total', 'CFW-FULL', 'Read-Only', 'Plaintext `LENGTH=`', 'Companion Repos', 'Supported Formats'],
      [':---', ':---:', ':---:', ':---:', ':---:', ':---:', ':---'],
      rows
    ),
  ].join('\n');
}

function renderSupportedCameras(data, stats) {
  const { byBrand, totalModels, totalRepos } = stats;
  const lines = [
    '<!-- AUTO-GENERATED FILE — DO NOT EDIT MANUALLY. -->',
    '<!-- Edit models.json and run: node scripts/generate-docs.mjs -->',
    '',
    `# Supported Cameras (${totalModels} Verified Models)`,
    '',
    `> **${totalModels} verified camera models** and **${totalRepos} companion repositories** (with decrypted partitions/streams and Ghidra 12.2 C decompilations), generated automatically from [\`models.json\`](./models.json).`,
    '',
    `**Jump to Brand:** ${BRAND_ORDER.map((b) => `[${BRAND_META[b].title} (${byBrand[b].total})](#${BRAND_META[b].anchor})`).join(' · ')} · [← Back to README](./README.md)`,
    '',
  ];

  // Brand summary table at top
  const summaryRows = BRAND_ORDER.map((b) => {
    const s = byBrand[b];
    const meta = BRAND_META[b];
    return [
      `[**${meta.title}**](#${meta.anchor})`,
      String(s.total),
      String(s.cfwFull),
      String(s.readOnly),
      String(s.plaintext),
      String(s.repos),
    ];
  });
  lines.push(
    renderTable(
      ['Brand', 'Verified Models', 'CFW-FULL', 'Read-Only', 'Plaintext `LENGTH=`', 'Companion Repos'],
      [':---', ':---:', ':---:', ':---:', ':---:', ':---:'],
      summaryRows
    ),
    ''
  );

  for (const brand of BRAND_ORDER) {
    const meta = BRAND_META[brand];
    const s = byBrand[brand];
    const parts = [`**${s.total} verified models**`];
    if (s.cfwFull) parts.push(`${s.cfwFull} \`CFW-FULL\``);
    if (s.readOnly) parts.push(`${s.readOnly} \`Read-Only\``);
    if (s.plaintext) parts.push(`${s.plaintext} \`Plaintext LENGTH=\``);
    parts.push(`${s.repos} companion repos`);

    lines.push('---', '', `## ${meta.title}`, '', parts.join(' · '), '');

    for (const grp of GROUPS[brand]) {
      const grpModels = data.models.filter((m) => m.brand === brand && m.group === grp.id);
      if (grpModels.length === 0) continue;

      const rows = grpModels.map((m) => grp.renderRow(m, data.githubOwner));
      const modelWord = grpModels.length === 1 ? 'model' : 'models';
      lines.push(
        '<details open>',
        `<summary><strong>${grp.title} (${grpModels.length} ${modelWord} — ${grp.subtitle})</strong></summary>`,
        ''
      );
      if (grp.intro) lines.push(grp.intro, '');
      lines.push(renderTable(grp.columns, grp.align, rows), '');
      if (grp.outro) lines.push(grp.outro, '');
      lines.push('</details>', '');
    }
  }

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

function replaceMarkerBlock(content, markerName, replacement) {
  const startTag = `<!-- AUTO:${markerName}:START -->`;
  const endTag = `<!-- AUTO:${markerName}:END -->`;
  const startIdx = content.indexOf(startTag);
  const endIdx = content.indexOf(endTag);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(`Missing or malformed marker block ${startTag} ... ${endTag} in README.md`);
  }
  return (
    content.slice(0, startIdx + startTag.length) +
    '\n' +
    replacement +
    '\n' +
    content.slice(endIdx)
  );
}

function main() {
  const data = JSON.parse(fs.readFileSync(MODELS_PATH, 'utf8'));
  validateModels(data);
  const stats = computeStats(data.models);

  const readmeRaw = fs.readFileSync(README_PATH, 'utf8');
  let nextReadme = replaceMarkerBlock(readmeRaw, 'STATS', renderStatsBlock(data, stats));
  nextReadme = replaceMarkerBlock(nextReadme, 'COMPAT_SUMMARY', renderCompatSummaryBlock(stats));

  const nextSupported = renderSupportedCameras(data, stats);

  if (CHECK_MODE) {
    const curSupported = fs.existsSync(SUPPORTED_PATH) ? fs.readFileSync(SUPPORTED_PATH, 'utf8') : '';
    const stale = [];
    if (nextReadme !== readmeRaw) stale.push('README.md');
    if (nextSupported !== curSupported) stale.push('SUPPORTED_CAMERAS.md');

    if (stale.length > 0) {
      console.error(`[docs:check] Out-of-date generated docs: ${stale.join(', ')}`);
      console.error('Run: node scripts/generate-docs.mjs');
      process.exit(1);
    }
    console.log(`[docs:check] OK — ${stats.totalModels} models, ${stats.totalRepos} repos in sync.`);
    return;
  }

  let changed = 0;
  if (nextReadme !== readmeRaw) {
    fs.writeFileSync(README_PATH, nextReadme, 'utf8');
    changed++;
    console.log('[docs] Updated README.md');
  }
  const curSupported = fs.existsSync(SUPPORTED_PATH) ? fs.readFileSync(SUPPORTED_PATH, 'utf8') : '';
  if (nextSupported !== curSupported) {
    fs.writeFileSync(SUPPORTED_PATH, nextSupported, 'utf8');
    changed++;
    console.log('[docs] Updated SUPPORTED_CAMERAS.md');
  }
  if (changed === 0) {
    console.log(`[docs] Already up to date (${stats.totalModels} models, ${stats.totalRepos} repos).`);
  } else {
    console.log(`[docs] Done (${stats.totalModels} models, ${stats.totalRepos} repos).`);
  }
}

main();
