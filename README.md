# open-camera-firmware

**Modular, zero-dependency reverse-engineering & modding toolkit for Panasonic Lumix, Leica (Venus Engine `UPD` / `.quf`), Fujifilm (`.DAT`), and Nikon (`.bin` XOR/`nkpack`) camera firmwares.**

<!-- AUTO:STATS:START -->
| Verified Cameras | Support Breakdown | Companion Repos | Decompiled C Functions | Brands & Formats Supported |
| :---: | :---: | :---: | :---: | :---: |
| **222** *(106 Lumix + 4 Leica + 55 Fujifilm + 48 Nikon + 9 Canon)* | **109 CFW-FULL** · **106 Read-Only** · **7 Plaintext** | **220** *(106 Lumix + 4 Leica + 55 Fujifilm + 48 Nikon + 7 Canon)* | **1,000,000+** *(Ghidra 12.2)* | Lumix/Leica `UPD` (`encMode=1/2/3`, Raw M4/3) · Fujifilm `.DAT` (Type 3/4/5/6/7/8 + `LENGTH=`) · Nikon `.bin` (XOR + `nkpack`) |

**Navigation:** [Panasonic Lumix (106)](./SUPPORTED_CAMERAS.md#panasonic-lumix) · [Leica (4)](./SUPPORTED_CAMERAS.md#leica) · [Fujifilm (55)](./SUPPORTED_CAMERAS.md#fujifilm) · [Nikon (48)](./SUPPORTED_CAMERAS.md#nikon) · [Canon (9)](./SUPPORTED_CAMERAS.md#canon) · [Full Matrix](./SUPPORTED_CAMERAS.md) · [Architecture](#modular-architecture) · [Quick Start](#quick-start) · [Crypto Specs](#how-panasonic-upd-mode-2-works)
<!-- AUTO:STATS:END -->

---

> **Decrypted firmwares, extracted partitions/streams, and Ghidra C decompilations are included directly in each companion repository** — ready to inspect, modify, repack, and re-sign (for all `CFW-FULL` models).

> [!WARNING]
> **Fujifilm Type-6 Flashing Warning (X-H1 Brick Report — Issue #4):** Type-6 custom firmware flashing is **NOT hardware-verified**. On a real **Fujifilm X-H1** (`FWUP0015.DAT`, Type 6 — see [fujifilm-x-h1-firmware-tools](https://github.com/iampaulc/fujifilm-x-h1-firmware-tools)), a structurally valid, checksum-matching patched firmware (`recompressMethod4` + `invert` + `resealType6Sums`, all Type-6 sums `MATCH`) was accepted and flashed by the camera updater, then **hard-bricked the body on reboot** (no top LCD, no `DISP/BACK + Power` recovery). A secondary boot-time integrity check on `stream_00` in NAND (or an IPL Method-4 decompressor constraint) is suspected. **Do not flash patched Type-6 Fujifilm firmwares until the X-Processor Pro IPL boot check is reverse-engineered.**

<details>
<summary><strong>Glossary &amp; Support Levels (What do <code>CFW-FULL</code>, <code>Read-Only</code>, <code>encMode</code>, <code>VMA</code> mean?)</strong></summary>

| Term | Meaning |
| :--- | :--- |
| **CFW-FULL** | **Custom Firmware — Full Support.** You can unpack, decrypt, modify, re-encrypt/repack, and **flash** a modified firmware onto the camera (no blocking cryptographic signature). |
| **Read-Only (NO CFW)** | **Research &amp; Decompilation Only.** You can inspect, unpack, and decompile the firmware in Ghidra, but **cannot flash** modified builds because the camera's bootloader enforces a cryptographic signature (**ECDSA P-256** or **XP5 Setup Envelope**) whose private key is held only by the manufacturer. |
| **Plaintext `LENGTH=`** | Unencrypted multi-section Fujifilm `.DAT` container (entry-level Bayer bodies) with ASCII `LENGTH=` / `CHECKSUM=` headers and 32-bit byte-sum verification. |
| **`UPD` (`encMode=1/2/3`)** | Panasonic/Leica update container format. `encMode=1` = MT19937 XOR stream (CFW-FULL); `encMode=2` = AES-128-CBC with known key (CFW-FULL); `encMode=3` = 5-round AES-128-CBC (user `--key` required) + ECDSA P-256 signature (Read-Only). |
| **Method-4 LZSS** | Fujifilm's bit-packed LZSS compression used inside Type 4/5/6/7/8 `.DAT` firmware streams (decompressed and surgically re-compressed by `brands/fujifilm.mjs`). |
| **SDRAM VMA** | Virtual Memory Address where the camera's bootloader loads the firmware into RAM — auto-detected by the toolkit so Ghidra resolves all function pointers and strings accurately. |
| **Roundtrip SHA-256** | **100% Bit-for-Bit** proof that unpacking and repacking an unmodified official firmware reproduces the exact same SHA-256 hash as the original file. |

</details>

---

<!-- AUTO:COMPAT_SUMMARY:START -->
## Supported Cameras (222 Verified Models)

> Full per-model compatibility tables, SDRAM VMA addresses, firmware versions, and companion repositories are maintained in **[SUPPORTED_CAMERAS.md](./SUPPORTED_CAMERAS.md)** (auto-generated from [`models.json`](./models.json)).

| Brand | Total | CFW-FULL | Read-Only | Plaintext `LENGTH=` | Companion Repos | Supported Formats |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| [**Panasonic Lumix**](./SUPPORTED_CAMERAS.md#panasonic-lumix) | 106 | **45** | 61 | 0 | 106 | `UPD` (`encMode=1/2/3`, Raw M4/3) |
| [**Leica**](./SUPPORTED_CAMERAS.md#leica) | 4 | **3** | 1 | 0 | 4 | Panasonic-OEM `UPD` (`encMode=1`, `.quf`) |
| [**Fujifilm**](./SUPPORTED_CAMERAS.md#fujifilm) | 55 | **29** | 19 | 7 | 55 | `.DAT` (Type 3/4/5/6/7/8 + `LENGTH=`) |
| [**Nikon**](./SUPPORTED_CAMERAS.md#nikon) | 48 | **32** | 16 | 0 | 48 | `.bin` (XOR + `nkpack`) |
| [**Canon**](./SUPPORTED_CAMERAS.md#canon) | 9 | 0 | 9 | 0 | 7 | `.FIR` (`0x120` header, `~sum32`, HMAC-SHA1) |
| [**All Brands (Full Matrix)**](./SUPPORTED_CAMERAS.md) | **222** | **109** | **106** | **7** | **220** | See [SUPPORTED_CAMERAS.md](./SUPPORTED_CAMERAS.md) for every model & companion repo |
<!-- AUTO:COMPAT_SUMMARY:END -->

---

## Modular Architecture

```text
open-camera-firmware.mjs   # Main CLI entry point (auto-detects Leica -> Lumix -> Fujifilm -> Nikon)
lib/utils.mjs              # Shared crypto, entropy, and CLI helpers
brands/
├── lumix.mjs              # Panasonic Lumix UPD (encMode=1/2/3 + Legacy M4/3)
├── leica.mjs              # Leica Panasonic-OEM UPD (D-LUX, V-LUX, C-LUX) & .quf (XOR 0xFF UPD, e.g. Leica Q)
├── fujifilm.mjs           # Fujifilm .DAT (Type 4/5/6/7/8, XOR 0xFF, Method-4 LZSS, Type-6 ~sum, ASCII LENGTH=)
└── nikon.mjs              # Nikon .bin (XOR + nkpack container)
models.json                # Single source of truth for all verified camera models & companion repos
scripts/generate-docs.mjs  # Validates models.json & regenerates README stats + SUPPORTED_CAMERAS.md
```

---

## How Panasonic `UPD` Mode 2 Works

Panasonic's `UPD` container (`0x000..0x1FF` plaintext outer header, `0x200..EOF` encrypted payload) uses a custom stream cipher built on **Mersenne Twister (`MT19937`)** with a **plaintext-parity index skip**:

1. **PRNG Initialization**: Standard `MT19937` (`N=624`, `M=397`, `MATRIX_A=0x9908B0DF`) seeded via `init_by_array()` with a 16-byte Little-Endian key (`0c9ef8efe6cd114f1f441e3e6735c285`).
2. **Stream Cipher** (for each 32-bit Little-Endian word $P_i$ from `payloadOffset` to EOF):
   $$C_i = P_i \oplus \text{temper}(W_{\text{idx}})$$
   $$\text{idx} \leftarrow \text{idx} + 1 + (\text{popcount}_{32}(P_i) \bmod 2)$$
   *Even bit-count plaintext words advance `idx` by `+1`; odd bit-count words skip an extra MT19937 word (`+2`).*
3. **Integrity Check**: Bytes `0x040..0x04F` of the outer header store `MD5(Plaintext[payloadOffset .. payloadOffset + payloadLength])`.
4. **Update Acceptance Gate (`buildRev`)**: Bytes `0x01C..0x01D` (mirrored at `payloadOffset + 0x10` and `program + 0x802`) store a monotonic 16-bit **build revision counter** (e.g. `0x0049` on TZ6 v1.20 → `0x004B` on v1.30). The camera's updater checks `newRev > currentRev` before prompting for an update; `encrypt --version X.YY` now bumps this counter automatically (or you can set an explicit value via `--rev 0x004C`).
5. **Hardware OSD CLUT Palette (`eep_fix` Mirror & Signed YCbCr)**: On Venus Engine IV (verified on DMC-TZ6), OSD CLUT palettes at `program + 0xF600` are **mirrored in `06_eep_fix.bin` (`+0x4600`)**, which overwrites `0x7790B000..0x7790FFFF` at boot — so palette mods must patch both partitions. Each 16-bit LE entry encodes `(Y << 8) | (Cb4 << 4) | Cr4` where `Cb4` and `Cr4` are **signed 4-bit two's complement** (`0x0 = 0`, `0x1..0x7 = +16..+112`, `0x8..0xF = -128..-16`).

---

## Quick Start

Requires **[Node.js](https://nodejs.org/) v18+** (zero `npm install` needed).

```bash
# 1. Inspect header metadata (model, version, encMode, hashMode, MD5, entropy)
node open-camera-firmware.mjs info FIRMWARE.bin

# 2. Decrypt & verify MD5 integrity
node open-camera-firmware.mjs decrypt FIRMWARE.bin FIRMWARE_DECRYPTED.bin

# 3. Instant X-ray scan (SDRAM VMA, code cave, service files, RAW/AVCHD, OSD battery lockout)
node open-camera-firmware.mjs scan FIRMWARE_DECRYPTED.bin

# 4. Unpack all internal partitions + partitions.json manifest
node open-camera-firmware.mjs unpack FIRMWARE_DECRYPTED.bin ./decrypted_partitions

# 5. Repack edited partitions back into a decrypted firmware image
node open-camera-firmware.mjs repack FIRMWARE_DECRYPTED.bin ./decrypted_partitions FIRMWARE_MOD_DEC.bin

# 6. Re-encrypt & re-sign (recalculates MD5 @0x040, updates BCD version & bumps buildRev)
node open-camera-firmware.mjs encrypt FIRMWARE_MOD_DEC.bin FIRMWARE_CUSTOM.bin --version 1.40
# Optional explicit build revision override:
# node open-camera-firmware.mjs encrypt FIRMWARE_MOD_DEC.bin FIRMWARE_CUSTOM.bin --version 1.40 --rev 0x004c

# 7. Wrap 01_program.bin as an ELF32 EM_MN10300 for Ghidra (auto-detects SDRAM load address)
node open-camera-firmware.mjs wrap-elf decrypted_partitions/01_program.bin program.elf auto
```

### Custom Key Override
If a Lumix model uses a different 16-byte MT19937 seed, pass `--key <32-hex-chars>` to `decrypt` or `encrypt`:
```bash
node open-camera-firmware.mjs decrypt MODEL.bin MODEL_DEC.bin --key 0c9ef8efe6cd114f1f441e3e6735c285
```

---

## Full Ghidra 12.x Decompilation Workflow (MN103S / AM33)

1. Install **Ghidra 12.x** with the **GhidraMn10300** processor module (`mn10300:LE:32:default`).
2. Wrap `01_program.bin` using `wrap-elf ... auto`.
3. Import into Ghidra GUI or run headless with the bundled `ghidra_scripts/ExportAllC.java` to export every function to plain C:
   ```bash
   analyzeHeadless ./ghidra_project fw_proj \
     -import program.elf \
     -processor "mn10300:LE:32:default" \
     -scriptPath ./ghidra_scripts \
     -postScript ExportAllC.java ./decompiled program_all.c -overwrite
   ```

---

## Adding or Updating a Camera Model

> **Do not edit compatibility tables or model counts in `README.md` or `SUPPORTED_CAMERAS.md` manually.**

1. Add or update the camera entry in [`models.json`](./models.json).
2. Regenerate the documentation and verify schema + formatting:
   ```bash
   node scripts/generate-docs.mjs
   node scripts/generate-docs.mjs --check
   ```
3. Commit `models.json`, `README.md`, and `SUPPORTED_CAMERAS.md` together.

---

## Disclaimer & Safety Warning

- **Use at your own risk.** Flashing modified firmware to a camera can permanently brick it if `00_boot.bin` or critical startup code is damaged. Never modify `00_boot.bin`, always test roundtrip SHA-256 first, and always flash with a fully charged battery.
- This project is an independent, clean-room reverse-engineering toolkit for research, interoperability, and hardware ownership. It is not affiliated with or endorsed by Panasonic Corporation.
