<!-- AUTO-GENERATED FILE — DO NOT EDIT MANUALLY. -->
<!-- Edit models.json and run: node scripts/generate-docs.mjs -->

# Supported Cameras (222 Verified Models)

> **222 verified camera models** and **220 companion repositories** (with decrypted partitions/streams and Ghidra 12.2 C decompilations), generated automatically from [`models.json`](./models.json).

**Jump to Brand:** [Panasonic Lumix (106)](#panasonic-lumix) · [Leica (4)](#leica) · [Fujifilm (55)](#fujifilm) · [Nikon (48)](#nikon) · [Canon (9)](#canon) · [← Back to README](./README.md)

| Brand | Verified Models | CFW-FULL | Read-Only | Plaintext `LENGTH=` | Companion Repos |
| :--- | :---: | :---: | :---: | :---: | :---: |
| [**Panasonic Lumix**](#panasonic-lumix) | 106 | 45 | 61 | 0 | 106 |
| [**Leica**](#leica) | 4 | 3 | 1 | 0 | 4 |
| [**Fujifilm**](#fujifilm) | 55 | 29 | 19 | 7 | 55 |
| [**Nikon**](#nikon) | 48 | 32 | 16 | 0 | 48 |
| [**Canon**](#canon) | 9 | 0 | 9 | 0 | 7 |

---

## Panasonic Lumix

**106 verified models** · 45 `CFW-FULL` · 61 `Read-Only` · 106 companion repos

<details open>
<summary><strong>Micro Four Thirds — M4/3 (9 models — <code>encMode=2</code> AES-128-CBC &amp; Raw 34-byte Framed)</strong></summary>

| Model | SoC / CPU | Firmware Tested | Partitions | SDRAM VMA (auto) | Roundtrip SHA-256 | Companion Repo |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| **DMC-GH2** *(M4/3 `encMode=2`)* | Venus Engine FHD (MN103S) | `GH2__V11.bin`, `GH2__V12.bin` | 2 | `0x40000000` | **100% Bit-for-Bit (AES-128-CBC)** | [lumix-gh2-firmware-tools](https://github.com/ocf-archive/lumix-gh2-firmware-tools) |
| **DMC-GF2** *(M4/3 `encMode=2`)* | Venus Engine FHD (MN103S) | `GF2__V11.bin` | 2 | `0x40000000` | **100% Bit-for-Bit (AES-128-CBC)** | [lumix-gf2-firmware-tools](https://github.com/ocf-archive/lumix-gf2-firmware-tools) |
| **DMC-GF3** *(M4/3 `encMode=2`)* | Venus Engine FHD (MN103S) | `GF3__V12.bin` | 2 | `0x40000000` | **100% Bit-for-Bit (AES-128-CBC)** | [lumix-gf3-firmware-tools](https://github.com/ocf-archive/lumix-gf3-firmware-tools) |
| **DMC-G3** *(M4/3 `encMode=2`)* | Venus Engine FHD (MN103S) | `G3___V12.bin` | 2 | `0x40000000` | **100% Bit-for-Bit (AES-128-CBC)** | [lumix-g3-firmware-tools](https://github.com/ocf-archive/lumix-g3-firmware-tools) |
| **DMC-GX1** *(M4/3 `encMode=2`)* | Venus Engine FHD (MN103S) | `GX1__V11.bin` | 2 | `0x40000000` | **100% Bit-for-Bit (AES-128-CBC)** | [lumix-gx1-firmware-tools](https://github.com/ocf-archive/lumix-gx1-firmware-tools) |
| **DMC-G1** *(M4/3 Raw Plaintext)* | Venus Engine HD (MN103S) | `G1___150.bin` | 1 | `0x40000000` | **Plaintext (34-byte framed)** | [lumix-g1-firmware-tools](https://github.com/ocf-archive/lumix-g1-firmware-tools) |
| **DMC-G2** *(M4/3 Raw Plaintext)* | Venus Engine HD II (MN103S) | `G2___V11.bin` | 1 | `0x40000000` | **Plaintext (34-byte framed)** | [lumix-g2-firmware-tools](https://github.com/ocf-archive/lumix-g2-firmware-tools) |
| **DMC-GF1** *(M4/3 Raw Plaintext)* | Venus Engine HD (MN103S) | `GF1__122.bin` | 1 | `0x40000000` | **Plaintext (34-byte framed)** | [lumix-gf1-firmware-tools](https://github.com/ocf-archive/lumix-gf1-firmware-tools) |
| **DMC-GH1** *(M4/3 Raw Plaintext)* | Venus Engine HD (MN103S) | `GH1__132.bin` | 1 | `0x40000000` | **Plaintext (34-byte framed)** | [lumix-gh1-firmware-tools](https://github.com/ocf-archive/lumix-gh1-firmware-tools) |

</details>

<details open>
<summary><strong>Travel Zoom — TZ / ZS Series (17 models — <code>encMode=1</code> MT19937)</strong></summary>

| Model | SoC / CPU | Firmware Tested | Partitions | SDRAM VMA (auto) | Roundtrip SHA-256 | Companion Repo |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| **DMC-TZ6 / DMC-ZS1** | Venus Engine IV (MN103S) | `TZ6__120.bin`, `TZ6__130.bin` | 10 | `0x77900000` | **100% Bit-for-Bit + Real Hardware Flash** | [lumix-tz6-firmware-tools](https://github.com/ocf-archive/lumix-tz6-firmware-tools) |
| **DMC-TZ7 / DMC-ZS3** | Venus Engine HD (MN103S) | `TZ7__130.bin` | 13 | `0x77900000` | **100% Bit-for-Bit** | [lumix-tz7-firmware-tools](https://github.com/ocf-archive/lumix-tz7-firmware-tools) |
| **DMC-TZ8 / DMC-ZS5** | Venus Engine HD II (MN103S) | `TZ8__V11.bin` | 15 | `0x77900000` | **100% Bit-for-Bit** | [lumix-tz8-firmware-tools](https://github.com/ocf-archive/lumix-tz8-firmware-tools) |
| **DMC-TZ10 / DMC-ZS7** | Venus Engine HD II (MN103S) | `TZ10_V12.bin` | 16 | `0x77880000` | **100% Bit-for-Bit** | [lumix-tz10-firmware-tools](https://github.com/ocf-archive/lumix-tz10-firmware-tools) |
| **DMC-TZ20 / DMC-ZS10** | Venus Engine FHD (MN103S) | `TZ20_V12.bin` | 17 | `0x7b600000` | **100% Bit-for-Bit** | [lumix-tz20-firmware-tools](https://github.com/ocf-archive/lumix-tz20-firmware-tools) |
| **DMC-TZ9 / DMC-ZS6** | Venus Engine HD II (MN103S) | `TZ9__V11.bin` | 13 | `0x77900000` | **100% Bit-for-Bit** | [lumix-tz9-firmware-tools](https://github.com/ocf-archive/lumix-tz9-firmware-tools) |
| **DMC-TZ65** | Venus Engine IV (MN103S) | `TZ65_110.bin` | 9 | `0x77900000` | **100% Bit-for-Bit** | [lumix-tz65-firmware-tools](https://github.com/ocf-archive/lumix-tz65-firmware-tools) |
| **DMC-TZ22** | Venus Engine FHD (MN103S) | `TZ20_V12.bin` | 17 | `0x7b600000` | **100% Bit-for-Bit** | [lumix-tz22-firmware-tools](https://github.com/ocf-archive/lumix-tz22-firmware-tools) |
| **DMC-TZ200** | Venus Engine (MN103S / ARM) | — | undefined | — | **Partial (Read-only `info`/`unpack` — NO CFW)** | [lumix-tz200-firmware-tools](https://github.com/ocf-archive/lumix-tz200-firmware-tools) |
| **DMC-TZ27** | Venus Engine (MN103S / ARM) | — | undefined | — | **Partial (Read-only `info`/`unpack` — NO CFW)** | [lumix-tz27-firmware-tools](https://github.com/ocf-archive/lumix-tz27-firmware-tools) |
| **DMC-TZ30** | Venus Engine (MN103S / ARM) | — | undefined | — | **Partial (Read-only `info`/`unpack` — NO CFW)** | [lumix-tz30-firmware-tools](https://github.com/ocf-archive/lumix-tz30-firmware-tools) |
| **DMC-TZ37** | Venus Engine (MN103S / ARM) | — | undefined | — | **Partial (Read-only `info`/`unpack` — NO CFW)** | [lumix-tz37-firmware-tools](https://github.com/ocf-archive/lumix-tz37-firmware-tools) |
| **DMC-TZ4** | Venus Engine (MN103S / ARM) | — | undefined | — | **Plaintext non-UPD** | [lumix-tz4-firmware-tools](https://github.com/ocf-archive/lumix-tz4-firmware-tools) |
| **DMC-TZ90** | Venus Engine (MN103S / ARM) | — | undefined | — | **Partial (Read-only `info`/`unpack` — NO CFW)** | [lumix-tz90-firmware-tools](https://github.com/ocf-archive/lumix-tz90-firmware-tools) |
| **DMC-TZ95** | Venus Engine (MN103S / ARM) | — | undefined | — | **Partial (Read-only `info`/`unpack` — NO CFW)** | [lumix-tz95-firmware-tools](https://github.com/ocf-archive/lumix-tz95-firmware-tools) |
| **DMC-TZ95D** | Venus Engine (MN103S / ARM) | — | undefined | — | **Partial (Read-only `info`/`unpack` — NO CFW)** | [lumix-tz95d-firmware-tools](https://github.com/ocf-archive/lumix-tz95d-firmware-tools) |
| **DMC-TZ99** | Venus Engine (MN103S / ARM) | — | undefined | — | **Partial (Read-only `info`/`unpack` — NO CFW)** | [lumix-tz99-firmware-tools](https://github.com/ocf-archive/lumix-tz99-firmware-tools) |

</details>

<details open>
<summary><strong>Enthusiast &amp; Bridge — LX / FZ Series (4 models — <code>encMode=1</code> MT19937)</strong></summary>

| Model | SoC / CPU | Firmware Tested | Partitions | SDRAM VMA (auto) | Roundtrip SHA-256 | Companion Repo |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| **DMC-LX3** | Venus Engine IV (MN103S) | `LX3__220.bin` | 8 | `0x77be0000` | **100% Bit-for-Bit** | [lumix-lx3-firmware-tools](https://github.com/ocf-archive/lumix-lx3-firmware-tools) |
| **DMC-LX5** | Venus Engine FHD (MN103S) | `LX5__V20.bin` | 15 | `0x77880000` | **100% Bit-for-Bit** | [lumix-lx5-firmware-tools](https://github.com/ocf-archive/lumix-lx5-firmware-tools) |
| **DMC-FZ45 / DMC-FZ40** | Venus Engine HD II (MN103S) | `FZ45_V11.bin` | 15 | `0x77880000` | **100% Bit-for-Bit** | [lumix-fz45-firmware-tools](https://github.com/ocf-archive/lumix-fz45-firmware-tools) |
| **DMC-FZ100** | Venus Engine FHD (MN103S) | `FZ100V13.bin` | 15 | `0x7b800000` | **100% Bit-for-Bit** | [lumix-fz100-firmware-tools](https://github.com/ocf-archive/lumix-fz100-firmware-tools) |

</details>

<details open>
<summary><strong>Rugged — FT / TS Series (3 models — <code>encMode=1</code> MT19937)</strong></summary>

| Model | SoC / CPU | Firmware Tested | Partitions | SDRAM VMA (auto) | Roundtrip SHA-256 | Companion Repo |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| **DMC-FT1 / DMC-TS1** | Venus Engine HD (MN103S) | `FT1__120.bin` | 13 | `0x77900000` | **100% Bit-for-Bit** | [lumix-ft1-firmware-tools](https://github.com/ocf-archive/lumix-ft1-firmware-tools) |
| **DMC-FT2 / DMC-TS2** | Venus Engine HD II (MN103S) | `FT2__V11.bin` | 15 | `0x77880000` | **100% Bit-for-Bit** | [lumix-ft2-firmware-tools](https://github.com/ocf-archive/lumix-ft2-firmware-tools) |
| **DMC-FT3 / DMC-TS3** | Venus Engine FHD (MN103S) | `FT3__V12.bin` | 17 | `0x7b700000` | **100% Bit-for-Bit** | [lumix-ft3-firmware-tools](https://github.com/ocf-archive/lumix-ft3-firmware-tools) |

</details>

<details open>
<summary><strong>Compact — FS / FX / FH / FP / LS / S / ZX Series (21 models — <code>encMode=1</code> MT19937)</strong></summary>

| Model | SoC / CPU | Firmware Tested | Partitions | SDRAM VMA (auto) | Roundtrip SHA-256 | Companion Repo |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| **DMC-FS7** | Venus Engine IV (MN103S) | `FS7__110.bin` | 11 | `0x55be0000` | **100% Bit-for-Bit** | [lumix-fs7-firmware-tools](https://github.com/ocf-archive/lumix-fs7-firmware-tools) |
| **DMC-FS15** | Venus Engine IV (MN103S) | `FS15_130.bin` | 11 | `0x75be0000` | **100% Bit-for-Bit** | [lumix-fs15-firmware-tools](https://github.com/ocf-archive/lumix-fs15-firmware-tools) |
| **DMC-FS25** | Venus Engine IV (MN103S) | `FS25_110.bin` | 11 | `0x75be0000` | **100% Bit-for-Bit** | [lumix-fs25-firmware-tools](https://github.com/ocf-archive/lumix-fs25-firmware-tools) |
| **DMC-FX40 / DMC-FX48** | Venus Engine V (MN103S) | `FX40_110.bin` | 13 | `0x77900000` | **100% Bit-for-Bit** | [lumix-fx40-firmware-tools](https://github.com/ocf-archive/lumix-fx40-firmware-tools) |
| **DMC-FX550 / DMC-FX580** | Venus Engine V (MN103S) | `FX550110.bin` | 13 | `0x77900000` | **100% Bit-for-Bit** | [lumix-fx550-firmware-tools](https://github.com/ocf-archive/lumix-fx550-firmware-tools) |
| **DMC-ZX3 / DMC-ZR3** | Venus Engine HD II (MN103S) | `ZX3__V11.bin` | 15 | `0x77880000` | **100% Bit-for-Bit** | [lumix-zx3-firmware-tools](https://github.com/ocf-archive/lumix-zx3-firmware-tools) |
| **DMC-FH22 / DMC-FS33** | Venus Engine IV (MN103S) | `FH22_V12.bin` | 12 | `0x77900000` | **100% Bit-for-Bit** | [lumix-fh22-firmware-tools](https://github.com/ocf-archive/lumix-fh22-firmware-tools) |
| **DMC-FP1** | Venus Engine IV (MN103S) | `FP1__V11.bin` | 12 | `0x77900000` | **100% Bit-for-Bit** | [lumix-fp1-firmware-tools](https://github.com/ocf-archive/lumix-fp1-firmware-tools) |
| **DMC-FP2** | Venus Engine IV (MN103S) | `FP2__V11.bin` | 12 | `0x77900000` | **100% Bit-for-Bit** | [lumix-fp2-firmware-tools](https://github.com/ocf-archive/lumix-fp2-firmware-tools) |
| **DMC-FP3** | Venus Engine IV (MN103S) | `FP3__V13.bin` | 12 | `0x77900000` | **100% Bit-for-Bit** | [lumix-fp3-firmware-tools](https://github.com/ocf-archive/lumix-fp3-firmware-tools) |
| **DMC-FS4** | Venus Engine IV (MN103S) | `FS4__110.bin` | 11 | `0x75be0000` | **100% Bit-for-Bit** | [lumix-fs4-firmware-tools](https://github.com/ocf-archive/lumix-fs4-firmware-tools) |
| **DMC-FS6** | Venus Engine IV (MN103S) | `FS6__110.bin` | 11 | `0x75be0000` | **100% Bit-for-Bit** | [lumix-fs6-firmware-tools](https://github.com/ocf-archive/lumix-fs6-firmware-tools) |
| **DMC-FS42** | Venus Engine IV (MN103S) | `FS42_110.bin` | 11 | `0x75be0000` | **100% Bit-for-Bit** | [lumix-fs42-firmware-tools](https://github.com/ocf-archive/lumix-fs42-firmware-tools) |
| **DMC-FS62** | Venus Engine IV (MN103S) | `FS62_110.bin` | 11 | `0x75be0000` | **100% Bit-for-Bit** | [lumix-fs62-firmware-tools](https://github.com/ocf-archive/lumix-fs62-firmware-tools) |
| **DMC-FX70** | Venus Engine HD II (MN103S) | `FX70_V11.bin` | 15 | `0x77880000` | **100% Bit-for-Bit** | [lumix-fx70-firmware-tools](https://github.com/ocf-archive/lumix-fx70-firmware-tools) |
| **DMC-FX75** | Venus Engine HD II (MN103S) | `FX75_V11.bin` | 14 | `0x77880000` | **100% Bit-for-Bit** | [lumix-fx75-firmware-tools](https://github.com/ocf-archive/lumix-fx75-firmware-tools) |
| **DMC-FX90** | Venus Engine FHD (MN103S) | `FX90_V20.bin` | 20 | `0x7b400000` | **100% Bit-for-Bit** | [lumix-fx90-firmware-tools](https://github.com/ocf-archive/lumix-fx90-firmware-tools) |
| **DMC-FX700** | Venus Engine FHD (MN103S) | `FX700V11.bin` | 15 | `0x77880000` | **100% Bit-for-Bit** | [lumix-fx700-firmware-tools](https://github.com/ocf-archive/lumix-fx700-firmware-tools) |
| **DMC-LS85** | Venus Engine IV (MN103S) | `LS85_110.bin` | 11 | `0x75be0000` | **100% Bit-for-Bit** | [lumix-ls85-firmware-tools](https://github.com/ocf-archive/lumix-ls85-firmware-tools) |
| **DMC-S1 / DMC-S3** | Venus Engine VI (MN103S) | `S1___V11.bin` | 12 | `0x77900000` | **100% Bit-for-Bit** | [lumix-s1-firmware-tools](https://github.com/ocf-archive/lumix-s1-firmware-tools) |
| **DMC-FS8** | Venus Engine (MN103S) | `FS7__110.bin` | 11 | `0x55be0000` | **100% Bit-for-Bit** | [lumix-fs8-firmware-tools](https://github.com/ocf-archive/lumix-fs8-firmware-tools) |

</details>

<details open>
<summary><strong>Partial Support — <code>encMode=3 / hashMode=3</code> Read-Only, NO CFW (46 models — 5-round AES-128-CBC decryption, ECDSA P-256 protected)</strong></summary>

`open-camera-firmware.mjs` (`info` and `unpack`) verifies the outer CRC-32 (`@0x040`) and parses the unencrypted container header (`"panasonic"` @ `0x200`, 64-byte **ECDSA P-256** signature @ `0x220`, inner `UPD\0` @ `0x2A0`, and 92-byte partition entries @ `0x2EC` containing each partition's 32-byte plaintext `SHA-256` and 16-byte `IV`).

If you have recovered your own camera's 16-byte resident AES key (e.g., read-only from RAM via vendor USB service mode — see [flickering-star/lumix-firmware-research](https://github.com/flickering-star/lumix-firmware-research) and [gavenomix/lumix-gx8-usb-service](https://github.com/gavenomix/lumix-gx8-usb-service)), pass `--key <32-hex>` to `unpack` to decrypt every `flg=3` partition using **5-round AES-128-CBC** (per-entry 16-byte IV) and verify each plaintext `SHA-256` digest offline:

```bash
node open-camera-firmware.mjs unpack GX80_V13.bin ./decrypted_v13 --key <32-hex-key>
```

Keys indexed in [`keys.json`](./keys.json) (currently **DMC-GM1**, **DMC-GM5**) are looked up automatically when `--key` is omitted. The ECDSA P-256 signature still blocks custom flashing (read-only analysis only).

| Model | Firmware Tested | Partitions | Support Level | Companion Repo |
| :--- | :--- | :--- | :--- | :--- |
| **DMC-G6** | `G6___V12.bin` | 6 (0 plain/sparse, 6 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-g6-firmware-tools](https://github.com/ocf-archive/lumix-g6-firmware-tools) |
| **DMC-GM1** | `GM1__V11.bin` | 6 partitions (decrypted via `keys.json`) | Read-only (`info`/`unpack`, 6/6 SHA-256 verified — NO CFW) | [lumix-gm1-firmware-tools](https://github.com/ocf-archive/lumix-gm1-firmware-tools) |
| **DMC-GM5** | `GM5__V11.bin` | 8 partitions (decrypted via `keys.json`) | Read-only (`info`/`unpack`, 8/8 SHA-256 verified — NO CFW) | [lumix-gm5-firmware-tools](https://github.com/ocf-archive/lumix-gm5-firmware-tools) |
| **DMC-GX80 / DMC-GX85 / DMC-GX7MK2** *(ARMv7)* | `GX80_V13.bin` | 25 (4 plain/sparse, 21 encrypted) | Read-only (`info`/`unpack`, 21/21 SHA-256 verified with `--key` — NO CFW) | [lumix-gx80-firmware-tools](https://github.com/ocf-archive/lumix-gx80-firmware-tools) |
| **DMC-GX7** | `GX7__V13.bin` | 6 (0 plain/sparse, 6 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-gx7-firmware-tools](https://github.com/ocf-archive/lumix-gx7-firmware-tools) |
| **DMC-GX8** | `GX8__V22.bin` | 23 (5 plain/sparse, 18 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-gx8-firmware-tools](https://github.com/ocf-archive/lumix-gx8-firmware-tools) |
| **DC-GX9** | `GX9__V15.bin` | 36 (9 plain/sparse, 27 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-gx9-firmware-tools](https://github.com/ocf-archive/lumix-gx9-firmware-tools) |
| **DMC-TZ40 / DMC-ZS30** | `TZ40_V13.bin` | 27 (7 plain/sparse, 20 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-tz40-firmware-tools](https://github.com/ocf-archive/lumix-tz40-firmware-tools) |
| **DMC-LF1** | `LF1__V12.bin` | 24 (8 plain/sparse, 16 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-lf1-firmware-tools](https://github.com/ocf-archive/lumix-lf1-firmware-tools) |
| **DMC-ZS60 / DMC-TZ80 / TZ81 / TZ82** | `ZS60_V12.bin` | 22 (4 plain/sparse, 18 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-zs60-firmware-tools](https://github.com/ocf-archive/lumix-zs60-firmware-tools) |
| **DMC-SZ9** | `SZ9__V13.bin` | 26 (5 plain/sparse, 21 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-sz9-firmware-tools](https://github.com/ocf-archive/lumix-sz9-firmware-tools) |
| **DC-BGH1** | `BGH1_V25.bin` | 47 (6 plain/sparse, 41 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-bgh1-firmware-tools](https://github.com/ocf-archive/lumix-bgh1-firmware-tools) |
| **DC-BS1H** | `BS1H_V14.bin` | 48 (7 plain/sparse, 41 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-bs1h-firmware-tools](https://github.com/ocf-archive/lumix-bs1h-firmware-tools) |
| **DC-S1** | `S1___V24.bin` | 53 (7 plain/sparse, 46 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-dc-s1-firmware-tools](https://github.com/ocf-archive/lumix-dc-s1-firmware-tools) |
| **DMC-FT5 / DMC-TS5** | `FT5__V14.bin` | 26 (7 plain/sparse, 19 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-ft5-firmware-tools](https://github.com/ocf-archive/lumix-ft5-firmware-tools) |
| **DC-FZ80 / DC-FZ82 / DC-FZ85** | `FZ80_V11.bin` | 22 (4 plain/sparse, 18 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-fz80-firmware-tools](https://github.com/ocf-archive/lumix-fz80-firmware-tools) |
| **DMC-FZ300 / DMC-FZ330** | `FZ300V22.bin` | 23 (5 plain/sparse, 18 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-fz300-firmware-tools](https://github.com/ocf-archive/lumix-fz300-firmware-tools) |
| **DMC-FZ1000** | `FZ1K_V22.bin` | 23 (6 plain/sparse, 17 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-fz1000-firmware-tools](https://github.com/ocf-archive/lumix-fz1000-firmware-tools) |
| **DMC-G7 / DMC-G70** | `G7___V22.bin` | 23 (5 plain/sparse, 18 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-g7-firmware-tools](https://github.com/ocf-archive/lumix-g7-firmware-tools) |
| **DMC-G80 / DMC-G81 / DMC-G85** *(ARMv7, MC361)* | `G80__V16.bin` | 24 (4 plain/sparse, 20 encrypted, decrypted via `keys.json`) | Read-only (`info`/`unpack`, 20/20 SHA-256 verified — NO CFW) | [lumix-g80-firmware-tools](https://github.com/ocf-archive/lumix-g80-firmware-tools) |
| **DC-G9** | `G9___V27.bin` | 49 (4 plain/sparse, 45 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-g9-firmware-tools](https://github.com/ocf-archive/lumix-g9-firmware-tools) |
| **DC-G9 II** | `G9m2_V27.bin` | 55 (13 plain/sparse, 42 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-g9m2-firmware-tools](https://github.com/ocf-archive/lumix-g9m2-firmware-tools) |
| **DC-G90 / DC-G91 / DC-G95** | `G90__V12.bin` | 38 (9 plain/sparse, 29 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-g90-firmware-tools](https://github.com/ocf-archive/lumix-g90-firmware-tools) |
| **DC-G97** | `G97__V13.bin` | 37 (8 plain/sparse, 29 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-g97-firmware-tools](https://github.com/ocf-archive/lumix-g97-firmware-tools) |
| **DC-G100 / DC-G110** | `G100_V13.bin` | 37 (8 plain/sparse, 29 encrypted) | Partial (Read-only `info`/`unpack`, `03_program.bin` plaintext ARMv7 16,042 funcs — NO CFW) | [lumix-g100-firmware-tools](https://github.com/ocf-archive/lumix-g100-firmware-tools) |
| **DC-G100D** | `G100DV15.bin` | 37 (8 plain/sparse, 29 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-g100d-firmware-tools](https://github.com/ocf-archive/lumix-g100d-firmware-tools) |
| **DC-GF9 / DC-GX800 / DC-GX850** | `GF9__V12.bin` | 23 (4 plain/sparse, 19 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-gf9-firmware-tools](https://github.com/ocf-archive/lumix-gf9-firmware-tools) |
| **DC-GF10 / DC-GX880** | `GF10AV12.bin` | 23 (4 plain/sparse, 19 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-gf10-firmware-tools](https://github.com/ocf-archive/lumix-gf10-firmware-tools) |
| **DC-GH5** | `GH5__V28.bin` | 40 (4 plain/sparse, 36 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-gh5-firmware-tools](https://github.com/ocf-archive/lumix-gh5-firmware-tools) |
| **DC-GH5M2** | `GH5m2V15.bin` | 44 (6 plain/sparse, 38 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-gh5m2-firmware-tools](https://github.com/ocf-archive/lumix-gh5m2-firmware-tools) |
| **DC-GH5S** | `GH5S_V25.bin` | 47 (9 plain/sparse, 38 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-gh5s-firmware-tools](https://github.com/ocf-archive/lumix-gh5s-firmware-tools) |
| **DC-GH7** | `GH7__V18.bin` | 55 (12 plain/sparse, 43 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-gh7-firmware-tools](https://github.com/ocf-archive/lumix-gh7-firmware-tools) |
| **DC-S1H** | `S1H__V28.bin` | 53 (7 plain/sparse, 46 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-s1h-firmware-tools](https://github.com/ocf-archive/lumix-s1h-firmware-tools) |
| **DC-S1R** | `S1R__V21.bin` | 53 (7 plain/sparse, 46 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-s1r-firmware-tools](https://github.com/ocf-archive/lumix-s1r-firmware-tools) |
| **DC-S5** | `S5___V29.bin` | 48 (7 plain/sparse, 41 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-s5-firmware-tools](https://github.com/ocf-archive/lumix-s5-firmware-tools) |
| **DC-S9** | `S9___V21.bin` | 55 (13 plain/sparse, 42 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-s9-firmware-tools](https://github.com/ocf-archive/lumix-s9-firmware-tools) |
| **DMC-LX10** | `LX10_V12.bin` | 22 (4 plain/sparse, 18 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-lx10-firmware-tools](https://github.com/ocf-archive/lumix-lx10-firmware-tools) |
| **DC-LX100M2** | `LX1M2V11.bin` | 33 (9 plain/sparse, 24 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-lx100m2-firmware-tools](https://github.com/ocf-archive/lumix-lx100m2-firmware-tools) |
| **DC-S1M2** | `S1m2_V15.bin` | 62 (13 plain/sparse, 49 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-s1m2-firmware-tools](https://github.com/ocf-archive/lumix-s1m2-firmware-tools) |
| **DC-S1M2ES** | `S1m2EV15.bin` | 62 (13 plain/sparse, 49 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-s1m2es-firmware-tools](https://github.com/ocf-archive/lumix-s1m2es-firmware-tools) |
| **DC-S1RM2** | `S1Rm2V16.bin` | 61 (13 plain/sparse, 48 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-s1rm2-firmware-tools](https://github.com/ocf-archive/lumix-s1rm2-firmware-tools) |
| **DC-S5M2** | `S5m2_V37.bin` | 58 (15 plain/sparse, 43 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-s5m2-firmware-tools](https://github.com/ocf-archive/lumix-s5m2-firmware-tools) |
| **DC-S5M2X** | `S5m2XV27.bin` | 58 (15 plain/sparse, 43 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-s5m2x-firmware-tools](https://github.com/ocf-archive/lumix-s5m2x-firmware-tools) |
| **DMC-SZ5** | `SZ5__V12.bin` | 20 (4 plain/sparse, 16 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-sz5-firmware-tools](https://github.com/ocf-archive/lumix-sz5-firmware-tools) |
| **DMC-SZ7** | `SZ7__V11.bin` | 17 (5 plain/sparse, 12 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [lumix-sz7-firmware-tools](https://github.com/ocf-archive/lumix-sz7-firmware-tools) |
| **DMC-TZ100 / DMC-ZS100 / TZ101 / TZ110 / ZS110 / TX1** | `ZS100V12.bin` | 22 (4 plain/sparse, 18 encrypted) | Read-only (`info`/`unpack`, 18/18 SHA-256 verified with `--key` — NO CFW) | [lumix-tz100-firmware-tools](https://github.com/ocf-archive/lumix-tz100-firmware-tools) |

*(Other 2013+ Lumix models in the same `encMode=3` generation — such as **GH3, GH4, LX100, TZ60/ZS40, TZ70/ZS50, FT5, FZ80, FZ300, FZ1000, LX10, TZ100, TZ200**, etc. — share this layout.)*

**Help Unlock `encMode=3` (Hardware / Bootloader Dump Needed):**
If you own an `encMode=3` camera (or donor board) and can pull a raw **SPI NOR flash / NAND / bootloader dump** (e.g. via SOIC-8 clip + **CH341A** / Raspberry Pi SPI, or UART/JTAG service pads), open a GitHub Issue or PR with your camera model, hardware setup, and dump details so we can reverse-engineer the bootloader key schedule together.

</details>

<details open>
<summary><strong>Non-UPD / OEM Plaintext Firmware (Read-Only) (6 models — Sanyo/Xacti MIPS32 Raw Flash &amp; Pre-UPD Plaintext Images)</strong></summary>

These Lumix compact/bridge models use plaintext OEM firmware images (e.g. Sanyo/Xacti MIPS32 raw flash `.elf`/`firmware.bin`) rather than the Panasonic `UPD\0` container, and are directly readable for Ghidra reverse engineering.

| Model | SoC / CPU | Firmware Tested | Support Level | Notes / Decompilation | Companion Repo |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **DMC-LZ40** | Sanyo/Xacti (MIPS32) | `firmware.bin` | `READ-ONLY` | Plaintext raw flash | [lumix-lz40-firmware-tools](https://github.com/ocf-archive/lumix-lz40-firmware-tools) |
| **DMC-SZ8** | Sanyo/Xacti (MIPS32) | `firmware.bin` | `READ-ONLY` | Plaintext raw flash (6,133 Ghidra funcs) | [lumix-sz8-firmware-tools](https://github.com/ocf-archive/lumix-sz8-firmware-tools) |
| **DMC-SZ10** | Sanyo/Xacti (MIPS32) | `CK36400.elf` | `READ-ONLY` | Plaintext raw flash (5,838 Ghidra funcs) | [lumix-sz10-firmware-tools](https://github.com/ocf-archive/lumix-sz10-firmware-tools) |
| **DMC-LS5** | Sanyo/Xacti (MIPS32) | `PDCE570a.elf` | `READ-ONLY` | Plaintext raw flash | [lumix-ls5-firmware-tools](https://github.com/ocf-archive/lumix-ls5-firmware-tools) |
| **DMC-TZ55** | Sanyo/Xacti (MIPS32) | — | `READ-ONLY` | Plaintext raw flash | [lumix-tz55-firmware-tools](https://github.com/ocf-archive/lumix-tz55-firmware-tools) |
| **DMC-XS1** | Sanyo/Xacti (MIPS32) | — | `READ-ONLY` | Plaintext raw flash | [lumix-xs1-firmware-tools](https://github.com/ocf-archive/lumix-xs1-firmware-tools) |

</details>

---

## Leica

**4 verified models** · 3 `CFW-FULL` · 1 `Read-Only` · 4 companion repos

<details open>
<summary><strong>Rebadged Venus Engine — D-Lux / V-Lux (3 models — <code>encMode=1</code> MT19937 (CFW-FULL))</strong></summary>

| Model | SoC / CPU | Firmware Tested | Partitions | SDRAM VMA (auto) | Roundtrip SHA-256 | Companion Repo |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| **Leica D-Lux 4** *(LX3)* | Venus Engine IV (MN103S) | `DLX4_220.bin` | 8 | `0x77be0000` | **100% Bit-for-Bit** | [lumix-dlux4-firmware-tools](https://github.com/ocf-archive/lumix-dlux4-firmware-tools) |
| **Leica D-Lux 5** *(LX5)* | Venus Engine FHD (MN103S) | `DL5__V20.bin` | 15 | `0x77880000` | **100% Bit-for-Bit** | [lumix-dlux5-firmware-tools](https://github.com/ocf-archive/lumix-dlux5-firmware-tools) |
| **Leica V-Lux 20** *(TZ10)* | Venus Engine HD II (MN103S) | `VL20_V20.bin` | 16 | `0x77880000` | **100% Bit-for-Bit** | [lumix-vlux20-firmware-tools](https://github.com/ocf-archive/lumix-vlux20-firmware-tools) |

</details>

<details open>
<summary><strong>Maestro II (<code>.quf</code>) — Read-Only, NO CFW (1 model — XOR <code>0xFF</code> Panasonic-OEM <code>UPD</code>)</strong></summary>

| Model | SoC / CPU | Firmware Tested | Partitions | Support Level | Companion Repo |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Leica Q (Typ 116)** *(CAYMN)* | Maestro II (Panasonic-OEM `.quf`) | `Q116_31_.quf` | 22 (2 plain, 20 encrypted) | Partial (Read-only `info`/`unpack` — NO CFW) | [leica-q-firmware-tools](https://github.com/ocf-archive/leica-q-firmware-tools) |

</details>

---

## Fujifilm

**55 verified models** · 29 `CFW-FULL` · 19 `Read-Only` · 7 `Plaintext LENGTH=` · 55 companion repos

<details open>
<summary><strong>CFW-FULL — Type 3 / 4 / 5 / 6 (29 models — <code>XOR 0xFF</code> + Method-4 LZSS / Type 3 Raw)</strong></summary>

| Model | Processor | Firmware Tested | Type | Streams | Verification | Companion Repo |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| **FinePix REAL 3D W3** | FinePix | `FPUPDATE.DAT` (v1.21) | Type 3 | 1 (ARM32 (32-bit)) | XOR 0xFF (Raw) | [fujifilm-real-3d-w3-firmware-tools](https://github.com/ocf-archive/fujifilm-real-3d-w3-firmware-tools) |
| **GFX 50R** | GFX/Other | `GXUP0002.DAT` (v3.17) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-gfx-50r-firmware-tools](https://github.com/ocf-archive/fujifilm-gfx-50r-firmware-tools) |
| **GFX 50S** | GFX/Other | `GXUP0001.DAT` (v4.82) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-gfx-50s-firmware-tools](https://github.com/ocf-archive/fujifilm-gfx-50s-firmware-tools) |
| **X-A1** | other | `FWUP0003.DAT` (v1.80) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x-a1-firmware-tools](https://github.com/ocf-archive/fujifilm-x-a1-firmware-tools) |
| **X-A2** | other | `FWUP0006.DAT` (v1.48) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x-a2-firmware-tools](https://github.com/ocf-archive/fujifilm-x-a2-firmware-tools) |
| **X-E1** | EXR Processor Pro | `FWUP0001.DAT` (v2.113) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x-e1-firmware-tools](https://github.com/ocf-archive/fujifilm-x-e1-firmware-tools) |
| **X-E2** | EXR Processor II | `FWUP0004.DAT` (v4.17) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x-e2-firmware-tools](https://github.com/ocf-archive/fujifilm-x-e2-firmware-tools) |
| **X-E2S** | EXR Processor II | `FWUP0009.DAT` (v1.17) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x-e2s-firmware-tools](https://github.com/ocf-archive/fujifilm-x-e2s-firmware-tools) |
| **X-E3** | X-Processor Pro | `FWUP0014.DAT` (v1.50) | Type 5 | 4 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x-e3-firmware-tools](https://github.com/ocf-archive/fujifilm-x-e3-firmware-tools) |
| **X-M1** | EXR Processor II | `FWUP0002.DAT` (v1.80) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x-m1-firmware-tools](https://github.com/ocf-archive/fujifilm-x-m1-firmware-tools) |
| **X-Pro1** | EXR Processor Pro | `FPUPDATE.DAT` (v3.130) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x-pro1-firmware-tools](https://github.com/ocf-archive/fujifilm-x-pro1-firmware-tools) |
| **X-Pro2** | X-Processor Pro | `FWUP0008.DAT` (v5.17) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x-pro2-firmware-tools](https://github.com/ocf-archive/fujifilm-x-pro2-firmware-tools) |
| **X-S1** | EXR Processor | `FPUPDATE.DAT` (v1.02) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x-s1-firmware-tools](https://github.com/ocf-archive/fujifilm-x-s1-firmware-tools) |
| **X-T1** | EXR Processor II | `FWUP0005.DAT` (v5.82) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x-t1-firmware-tools](https://github.com/ocf-archive/fujifilm-x-t1-firmware-tools) |
| **X-T10** | EXR Processor II | `FWUP0007.DAT` (v1.49) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x-t10-firmware-tools](https://github.com/ocf-archive/fujifilm-x-t10-firmware-tools) |
| **X-T2** | X-Processor Pro | `FWUP0010.DAT` (v4.65) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x-t2-firmware-tools](https://github.com/ocf-archive/fujifilm-x-t2-firmware-tools) |
| **X-T20** | X-Processor Pro | `FWUP0013.DAT` (v2.17) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x-t20-firmware-tools](https://github.com/ocf-archive/fujifilm-x-t20-firmware-tools) |
| **X-H1** | X-Processor Pro | `FWUP0015.DAT` (v2.15) | Type 6 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 + Type-6 sums | [fujifilm-x-h1-firmware-tools](https://github.com/ocf-archive/fujifilm-x-h1-firmware-tools) |
| **X10** | EXR Processor | `FPUPDATE.DAT` (v2.01) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x10-firmware-tools](https://github.com/ocf-archive/fujifilm-x10-firmware-tools) |
| **X100F** | X-Processor Pro | `FPUPDATE.DAT` (v2.18) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x100f-firmware-tools](https://github.com/ocf-archive/fujifilm-x100f-firmware-tools) |
| **X100S** | EXR Processor II | `FPUPDATE.DAT` (v1.33) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x100s-firmware-tools](https://github.com/ocf-archive/fujifilm-x100s-firmware-tools) |
| **X100T** | EXR Processor II | `FPUPDATE.DAT` (v1.17) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x100t-firmware-tools](https://github.com/ocf-archive/fujifilm-x100t-firmware-tools) |
| **X20** | EXR Processor II | `FPUPDATE.DAT` (v1.03) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x20-firmware-tools](https://github.com/ocf-archive/fujifilm-x20-firmware-tools) |
| **X30** | EXR Processor II | `FPUPDATE.DAT` (v1.03) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x30-firmware-tools](https://github.com/ocf-archive/fujifilm-x30-firmware-tools) |
| **X70** | EXR Processor II | `FPUPDATE.DAT` (v1.16) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-x70-firmware-tools](https://github.com/ocf-archive/fujifilm-x70-firmware-tools) |
| **XF1** | other | `FPUPDATE.DAT` (v1.01) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-xf1-firmware-tools](https://github.com/ocf-archive/fujifilm-xf1-firmware-tools) |
| **XQ1** | EXR Processor II | `FPUPDATE.DAT` (v1.33) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-xq1-firmware-tools](https://github.com/ocf-archive/fujifilm-xq1-firmware-tools) |
| **XQ2** | EXR Processor II | `FPUPDATE.DAT` (v1.01) | Type 4 | 2 (ARM32 (32-bit)) | XOR 0xFF + Method-4 | [fujifilm-xq2-firmware-tools](https://github.com/ocf-archive/fujifilm-xq2-firmware-tools) |
| **FinePix F200EXR** | FinePix | `FPUPDATE.DAT` (v1.20) | Type 3 | 1 (ARM32 (32-bit)) | XOR 0xFF (Raw) | [fujifilm-finepix-f200exr-firmware-tools](https://github.com/ocf-archive/fujifilm-finepix-f200exr-firmware-tools) |

</details>

<details open>
<summary><strong>Fujifilm READ-ONLY (19 models — Type 6 XP5 / Type 7 / Type 8 ECDSA P-256)</strong></summary>

| Model | Processor | Firmware Tested | Type | Streams | Signing / Protection | Companion Repo |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| **GFX100RF** | GFX/Other | `GXUP0008.DAT` (v1.20) | Type 8 | 6 (AArch64 (64-bit)) | ECDSA P-256 (72B) | [fujifilm-gfx100rf-firmware-tools](https://github.com/ocf-archive/fujifilm-gfx100rf-firmware-tools) |
| **GFX100S** | GFX/Other | `GXUP0004.DAT` (v2.19) | Type 6 | 4 (ARM32 (32-bit)) | XP5 Setup Envelope | [fujifilm-gfx100s-firmware-tools](https://github.com/ocf-archive/fujifilm-gfx100s-firmware-tools) |
| **X-E4** | X-Processor 4 | `FWUP0026.DAT` (v2.01) | Type 6 | 4 (ARM32 (32-bit)) | XP5 Setup Envelope | [fujifilm-x-e4-firmware-tools](https://github.com/ocf-archive/fujifilm-x-e4-firmware-tools) |
| **X-E5** | X-Processor 5 | `FWUP0036.DAT` (v1.18) | Type 8 | 7 (AArch64 (64-bit)) | ECDSA P-256 (72B) | [fujifilm-x-e5-firmware-tools](https://github.com/ocf-archive/fujifilm-x-e5-firmware-tools) |
| **X-H2** | X-Processor 5 | `FWUP0028.DAT` (v5.51) | Type 6 | 4 (AArch64 (64-bit)) | XP5 Setup Envelope | [fujifilm-x-h2-firmware-tools](https://github.com/ocf-archive/fujifilm-x-h2-firmware-tools) |
| **X-H2S** | X-Processor 5 | `FWUP0027.DAT` (v7.49) | Type 6 | 4 (AArch64 (64-bit)) | XP5 Setup Envelope | [fujifilm-x-h2s-firmware-tools](https://github.com/ocf-archive/fujifilm-x-h2s-firmware-tools) |
| **X-M5** | X-Processor 5 | `FWUP0034.DAT` (v1.48) | Type 8 | 7 (AArch64 (64-bit)) | ECDSA P-256 (72B) | [fujifilm-x-m5-firmware-tools](https://github.com/ocf-archive/fujifilm-x-m5-firmware-tools) |
| **X-Pro3** | X-Processor 4 | `FWUP0021.DAT` (v2.00) | Type 6 | 2 (ARM32 (32-bit)) | XP5 Setup Envelope | [fujifilm-x-pro3-firmware-tools](https://github.com/ocf-archive/fujifilm-x-pro3-firmware-tools) |
| **X-S10** | X-Processor 4 | `FWUP0025.DAT` (v3.17) | Type 6 | 4 (ARM32 (32-bit)) | XP5 Setup Envelope | [fujifilm-x-s10-firmware-tools](https://github.com/ocf-archive/fujifilm-x-s10-firmware-tools) |
| **X-S20** | X-Processor 5 | `FWUP0031.DAT` (v3.48) | Type 6 | 4 (AArch64 (64-bit)) | XP5 Setup Envelope | [fujifilm-x-s20-firmware-tools](https://github.com/ocf-archive/fujifilm-x-s20-firmware-tools) |
| **X-T3** | X-Processor 4 | `FWUP0019.DAT` (v5.17) | Type 6 | 2 (ARM32 (32-bit)) | XP5 Setup Envelope | [fujifilm-x-t3-firmware-tools](https://github.com/ocf-archive/fujifilm-x-t3-firmware-tools) |
| **X-T30** | X-Processor 4 | `FWUP0020.DAT` (v2.01) | Type 6 | 2 (ARM32 (32-bit)) | XP5 Setup Envelope | [fujifilm-x-t30-firmware-tools](https://github.com/ocf-archive/fujifilm-x-t30-firmware-tools) |
| **X-T30 II** | X-Processor 4 | `FWUP0029.DAT` (v2.04) | Type 6 | 4 (ARM32 (32-bit)) | XP5 Setup Envelope | [fujifilm-x-t30-ii-firmware-tools](https://github.com/ocf-archive/fujifilm-x-t30-ii-firmware-tools) |
| **X-T30 III** | X-Processor 5 | `FWUP0037.DAT` (v1.16) | Type 8 | 7 (AArch64 (64-bit)) | ECDSA P-256 (72B) | [fujifilm-x-t30-iii-firmware-tools](https://github.com/ocf-archive/fujifilm-x-t30-iii-firmware-tools) |
| **X-T4** | X-Processor 4 | `FWUP0024.DAT` (v2.18) | Type 6 | 4 (ARM32 (32-bit)) | XP5 Setup Envelope | [fujifilm-x-t4-firmware-tools](https://github.com/ocf-archive/fujifilm-x-t4-firmware-tools) |
| **X-T5** | X-Processor 5 | `FWUP0030.DAT` (v4.50) | Type 6 | 4 (AArch64 (64-bit)) | XP5 Setup Envelope | [fujifilm-x-t5-firmware-tools](https://github.com/ocf-archive/fujifilm-x-t5-firmware-tools) |
| **X-T50** | X-Processor 5 | `FWUP0033.DAT` (v1.50) | Type 8 | 6 (AArch64 (64-bit)) | ECDSA P-256 (72B) | [fujifilm-x-t50-firmware-tools](https://github.com/ocf-archive/fujifilm-x-t50-firmware-tools) |
| **X100V** | X-Processor 4 | `FPUPDATE.DAT` (v3.01) | Type 6 | 2 (ARM32 (32-bit)) | XP5 Setup Envelope | [fujifilm-x100v-firmware-tools](https://github.com/ocf-archive/fujifilm-x100v-firmware-tools) |
| **X100VI** | X-Processor 5 | `FPUPDATE.DAT` (v1.49) | Type 8 | 6 (AArch64 (64-bit)) | ECDSA P-256 (72B) | [fujifilm-x100vi-firmware-tools](https://github.com/ocf-archive/fujifilm-x100vi-firmware-tools) |

</details>

<details open>
<summary><strong>Fujifilm Entry-Level — Plaintext ASCII <code>LENGTH=</code> Container (7 models — Unencrypted multi-section container)</strong></summary>

These Bayer-sensor Fujifilm bodies use a multi-section plaintext container with `0x100`-aligned `LENGTH=...` / `CHECKSUM=...` ASCII headers and 32-bit byte-sum verification (fully supported by `open-camera-firmware.mjs info` and `unpack`).

| Model | Firmware Tested | Container Format | Checksum | Support Level | Companion Repo |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **X-A3** | `FWUP0011.DAT` | `ASCII LENGTH= (5 sections)` | 32-bit byte-sum (5/5 MATCH) | `info / unpack` | [fujifilm-x-a3-firmware-tools](https://github.com/ocf-archive/fujifilm-x-a3-firmware-tools) |
| **X-A5** | `FWUP0016.DAT` | `ASCII LENGTH=` | 32-bit byte-sum | `info / unpack` | [fujifilm-x-a5-firmware-tools](https://github.com/ocf-archive/fujifilm-x-a5-firmware-tools) |
| **X-A7** | `FWUP0022.DAT` | `ASCII LENGTH=` | 32-bit byte-sum | `info / unpack` | [fujifilm-x-a7-firmware-tools](https://github.com/ocf-archive/fujifilm-x-a7-firmware-tools) |
| **X-A10** | `FWUP0012.DAT` | `ASCII LENGTH=` | 32-bit byte-sum | `info / unpack` | [fujifilm-x-a10-firmware-tools](https://github.com/ocf-archive/fujifilm-x-a10-firmware-tools) |
| **X-A20** | `FWUP0017.DAT` | `ASCII LENGTH=` | 32-bit byte-sum | `info / unpack` | [fujifilm-x-a20-firmware-tools](https://github.com/ocf-archive/fujifilm-x-a20-firmware-tools) |
| **X-T100** | `FWUP0018.DAT` | `ASCII LENGTH=` | 32-bit byte-sum | `info / unpack` | [fujifilm-x-t100-firmware-tools](https://github.com/ocf-archive/fujifilm-x-t100-firmware-tools) |
| **X-T200** | `FWUP0023.DAT` | `ASCII LENGTH=` | 32-bit byte-sum | `info / unpack` | [fujifilm-x-t200-firmware-tools](https://github.com/ocf-archive/fujifilm-x-t200-firmware-tools) |

</details>

---

## Nikon

**48 verified models** · 32 `CFW-FULL` · 16 `Read-Only` · 48 companion repos

<details open>
<summary><strong>Nikon DSLR &amp; COOLPIX A — XOR + <code>nkpack</code> Container (31 models — CFW-FULL)</strong></summary>

All Nikon models below use the XOR-encrypted `nkpack` container format, with full `info` / `decrypt` / `unpack` / `repack` / `encrypt` support and **100% Bit-for-Bit** roundtrip verification.

| Model | SoC / CPU | Container | Support Level | Roundtrip SHA-256 | Companion Repo |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **COOLPIX A** | EXPEED 2 / 3 (FR80 / ARM) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-a-firmware-tools](https://github.com/ocf-archive/nikon-a-firmware-tools) |
| **D300S** | EXPEED (FR80) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d300s-firmware-tools](https://github.com/ocf-archive/nikon-d300s-firmware-tools) |
| **D3100** | EXPEED 2 (FR80) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d3100-firmware-tools](https://github.com/ocf-archive/nikon-d3100-firmware-tools) |
| **D3200** | EXPEED 3 (FR80) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d3200-firmware-tools](https://github.com/ocf-archive/nikon-d3200-firmware-tools) |
| **D3300** | EXPEED 4 (ARM) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d3300-firmware-tools](https://github.com/ocf-archive/nikon-d3300-firmware-tools) |
| **D3S** | EXPEED (FR80) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d3s-firmware-tools](https://github.com/ocf-archive/nikon-d3s-firmware-tools) |
| **D4** | EXPEED 3 (FR80) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d4-firmware-tools](https://github.com/ocf-archive/nikon-d4-firmware-tools) |
| **D4S** | EXPEED 4 (ARM) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d4s-firmware-tools](https://github.com/ocf-archive/nikon-d4s-firmware-tools) |
| **D5000** | EXPEED (FR80) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d5000-firmware-tools](https://github.com/ocf-archive/nikon-d5000-firmware-tools) |
| **D5100** | EXPEED 2 (FR80) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d5100-firmware-tools](https://github.com/ocf-archive/nikon-d5100-firmware-tools) |
| **D5200** | EXPEED 3 (FR80) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d5200-firmware-tools](https://github.com/ocf-archive/nikon-d5200-firmware-tools) |
| **D5300** | EXPEED 4 (ARM) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d5300-firmware-tools](https://github.com/ocf-archive/nikon-d5300-firmware-tools) |
| **D5500** | EXPEED 4 (ARM) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d5500-firmware-tools](https://github.com/ocf-archive/nikon-d5500-firmware-tools) |
| **D600** | EXPEED 3 (FR80) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d600-firmware-tools](https://github.com/ocf-archive/nikon-d600-firmware-tools) |
| **D610** | EXPEED 3 (FR80) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d610-firmware-tools](https://github.com/ocf-archive/nikon-d610-firmware-tools) |
| **D7000** | EXPEED 2 (FR80) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d7000-firmware-tools](https://github.com/ocf-archive/nikon-d7000-firmware-tools) |
| **D7200** | EXPEED 4 (ARM) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d7200-firmware-tools](https://github.com/ocf-archive/nikon-d7200-firmware-tools) |
| **D750** | EXPEED 4 (ARM) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d750-firmware-tools](https://github.com/ocf-archive/nikon-d750-firmware-tools) |
| **D800** | EXPEED 3 (FR80) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d800-firmware-tools](https://github.com/ocf-archive/nikon-d800-firmware-tools) |
| **D800E** | EXPEED 3 (FR80) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d800e-firmware-tools](https://github.com/ocf-archive/nikon-d800e-firmware-tools) |
| **D810** | EXPEED 4 (ARM) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d810-firmware-tools](https://github.com/ocf-archive/nikon-d810-firmware-tools) |
| **D810A** | EXPEED 4 (ARM) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-d810a-firmware-tools](https://github.com/ocf-archive/nikon-d810a-firmware-tools) |
| **Df** | EXPEED 3 (FR80) | XOR + `nkpack` | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-df-firmware-tools](https://github.com/ocf-archive/nikon-df-firmware-tools) |
| **1 AW1** | EXPEED 3A (ARM) | Nikon 1 (0x20 spaces + N1 XOR + `nkpack`) | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-1-aw1-firmware-tools](https://github.com/ocf-archive/nikon-1-aw1-firmware-tools) |
| **1 J1** | EXPEED 3 (ARM) | Nikon 1 (0x20 spaces + N1 XOR + `nkpack`) | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-1-j1-firmware-tools](https://github.com/ocf-archive/nikon-1-j1-firmware-tools) |
| **1 J2** | EXPEED 3 (ARM) | Nikon 1 (0x20 spaces + N1 XOR + `nkpack`) | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-1-j2-firmware-tools](https://github.com/ocf-archive/nikon-1-j2-firmware-tools) |
| **1 J3** | EXPEED 3A (ARM) | Nikon 1 (0x20 spaces + N1 XOR + `nkpack`) | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-1-j3-firmware-tools](https://github.com/ocf-archive/nikon-1-j3-firmware-tools) |
| **1 J5** | EXPEED 5A (ARM) | Nikon 1 (0x20 spaces + N1 XOR + `nkpack`) | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-1-j5-firmware-tools](https://github.com/ocf-archive/nikon-1-j5-firmware-tools) |
| **1 V2** | EXPEED 3A (ARM) | Nikon 1 (0x20 spaces + N1 XOR + `nkpack`) | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-1-v2-firmware-tools](https://github.com/ocf-archive/nikon-1-v2-firmware-tools) |
| **1 V3** | EXPEED 4A (ARM) | Nikon 1 (0x20 spaces + N1 XOR + `nkpack`) | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-1-v3-firmware-tools](https://github.com/ocf-archive/nikon-1-v3-firmware-tools) |
| **1 V1** | EXPEED 3 (ARM) | Nikon 1 (0x20 spaces + N1 XOR + `nkpack`) | `CFW-FULL` | **100% Bit-for-Bit** | [nikon-1-v1-firmware-tools](https://github.com/ocf-archive/nikon-1-v1-firmware-tools) |

</details>

<details open>
<summary><strong>Nikon DSLR — Gen 2 Container (1 model — CFW-FULL (<code>0x20</code> SHA-1 + XOR + <code>nkpack</code>))</strong></summary>

These models use the Gen 2 container (`0x20` header + `0x20` spaces + 3-table XOR `@0x40`). `header[0:20]` is SHA-1 of the decrypted container followed by the 8-byte model key in [`keys.json`](./keys.json). `repack` recomputes that digest. `header[20:32]` is copied unchanged.

| Model | SoC / CPU | Container | Support Level | Roundtrip SHA-256 | Companion Repo |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **D5600** | EXPEED 4 (ARM) | Gen 2 (0x20 digest + XOR + `nkpack`) | `CFW-FULL` | **100% Bit-for-Bit (SHA-1 plaintext || K8)** | [nikon-d5600-firmware-tools](https://github.com/ocf-archive/nikon-d5600-firmware-tools) |

</details>

<details open>
<summary><strong>Nikon EXPEED 5 / 6 / 7 DSLR &amp; Nikon Z — Gen 2 Container (16 models — READ-ONLY (<code>0x20</code> Digest + <code>0x20</code> Spaces + XOR + <code>nkpack</code>))</strong></summary>

These EXPEED 5/6/7 DSLR and Nikon Z models use the Gen 2 container (`0x20` header digest + `0x20` spaces + 3-table XOR `@0x40`), with full `info` / `decrypt` / `unpack` support and CRC-16 verification (**READ-ONLY — NO CFW**, as `0x00..0x20` header digest is unverified for re-signing).

| Model | SoC / CPU | Container | Support Level | Verification | Companion Repo |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **D3400** | EXPEED 4 (ARM) | Gen 2 (0x20 digest + XOR + `nkpack`) | `READ-ONLY` | CRC-16 Verified (Read-only — NO CFW) | [nikon-d3400-firmware-tools](https://github.com/ocf-archive/nikon-d3400-firmware-tools) |
| **D5** | EXPEED 5 (ARM) | Gen 2 (0x20 digest + XOR + `nkpack`) | `READ-ONLY` | CRC-16 Verified (Read-only — NO CFW) | [nikon-d5-firmware-tools](https://github.com/ocf-archive/nikon-d5-firmware-tools) |
| **D500** | EXPEED 5 (ARM) | Gen 2 (0x20 digest + XOR + `nkpack`) | `READ-ONLY` | CRC-16 Verified (Read-only — NO CFW) | [nikon-d500-firmware-tools](https://github.com/ocf-archive/nikon-d500-firmware-tools) |
| **D7500** | EXPEED 5 (ARM) | Gen 2 (0x20 digest + XOR + `nkpack`) | `READ-ONLY` | CRC-16 Verified (Read-only — NO CFW) | [nikon-d7500-firmware-tools](https://github.com/ocf-archive/nikon-d7500-firmware-tools) |
| **D780** | EXPEED 6 (ARM) | Gen 2 (0x20 digest + XOR + `nkpack`) | `READ-ONLY` | CRC-16 Verified (Read-only — NO CFW) | [nikon-d780-firmware-tools](https://github.com/ocf-archive/nikon-d780-firmware-tools) |
| **D850** | EXPEED 5 (ARM) | Gen 2 (0x20 digest + XOR + `nkpack`) | `READ-ONLY` | CRC-16 Verified (Read-only — NO CFW) | [nikon-d850-firmware-tools](https://github.com/ocf-archive/nikon-d850-firmware-tools) |
| **Z5** | EXPEED 6 (ARM) | Gen 2 (0x20 digest + XOR + `nkpack`) | `READ-ONLY` | CRC-16 Verified (Read-only — NO CFW) | [nikon-z5-firmware-tools](https://github.com/ocf-archive/nikon-z5-firmware-tools) |
| **Z6** | EXPEED 6 (ARM) | Gen 2 (0x20 digest + XOR + `nkpack`) | `READ-ONLY` | CRC-16 Verified (Read-only — NO CFW) | [nikon-z6-firmware-tools](https://github.com/ocf-archive/nikon-z6-firmware-tools) |
| **Z6 II** | EXPEED 6 (ARM) | Gen 2 (0x20 digest + XOR + `nkpack`) | `READ-ONLY` | CRC-16 Verified (Read-only — NO CFW) | [nikon-z6ii-firmware-tools](https://github.com/ocf-archive/nikon-z6ii-firmware-tools) |
| **Z7** | EXPEED 6 (ARM) | Gen 2 (0x20 digest + XOR + `nkpack`) | `READ-ONLY` | CRC-16 Verified (Read-only — NO CFW) | [nikon-z7-firmware-tools](https://github.com/ocf-archive/nikon-z7-firmware-tools) |
| **Z8** | EXPEED 7 (AArch64) | Gen 2 (0x20 digest + XOR + `nkpack`) | `READ-ONLY` | CRC-16 Verified (Read-only — NO CFW) | [nikon-z8-firmware-tools](https://github.com/ocf-archive/nikon-z8-firmware-tools) |
| **Z9** | EXPEED 7 (AArch64) | Gen 2 (0x20 digest + XOR + `nkpack`) | `READ-ONLY` | CRC-16 Verified (Read-only — NO CFW) | [nikon-z9-firmware-tools](https://github.com/ocf-archive/nikon-z9-firmware-tools) |
| **Z50** | EXPEED 6 (ARM) | Gen 2 (0x20 digest + XOR + `nkpack`) | `READ-ONLY` | CRC-16 Verified (Read-only — NO CFW) | [nikon-z50-firmware-tools](https://github.com/ocf-archive/nikon-z50-firmware-tools) |
| **Zfc** | EXPEED 6 (ARM) | Gen 2 (0x20 digest + XOR + `nkpack`) | `READ-ONLY` | CRC-16 Verified (Read-only — NO CFW) | [nikon-zfc-firmware-tools](https://github.com/ocf-archive/nikon-zfc-firmware-tools) |
| **D6** | EXPEED 6 (ARM) | Gen 2 (0x20 digest + XOR + `nkpack`) | `READ-ONLY` | CRC-16 Verified (Read-only — NO CFW) | [nikon-d6-firmware-tools](https://github.com/ocf-archive/nikon-d6-firmware-tools) |
| **Z7 II** | EXPEED 6 (ARM) | Gen 2 (0x20 digest + XOR + `nkpack`) | `READ-ONLY` | CRC-16 Verified (Read-only — NO CFW) | [nikon-z7ii-firmware-tools](https://github.com/ocf-archive/nikon-z7ii-firmware-tools) |

</details>

---

## Canon

**9 verified models** · 9 `Read-Only` · 7 companion repos

<details open>
<summary><strong>Canon EOS — DIGIC <code>.FIR</code> Container (9 models — READ-ONLY (<code>0x120</code> header, <code>~sum32</code> verified, HMAC-SHA1))</strong></summary>

These Canon EOS models use the `0x120`-byte DIGIC `.FIR` container with global `~sum32` checksum verification (`@0x20`), flasher/firmware HMAC-SHA1 blocks (`@0x68` / `@0x88`), and encrypted payloads (**READ-ONLY `info`/`unpack` — NO CFW**).

| Model | SoC / CPU | Firmware Tested | Support Level | Verification | Companion Repo |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **EOS 550D / Rebel T2i / Kiss X4** | DIGIC 4 | `e8kr7109.fir`, `e8kr7110.FIR` | `READ-ONLY` | Header `~sum32` MATCH (info/unpack — NO CFW) | — |
| **EOS 6D** | DIGIC 5+ | `6D000116.FIR` | `READ-ONLY` | Header `~sum32` MATCH (info/unpack — NO CFW) | — |
| **EOS-1D Mark III** | Dual DIGIC III | `1D300132.FIR` | `READ-ONLY` | v4-XOR updater decrypted (VxWorks, 16,440 Ghidra fns; main fw AES-128-CBC ROM key) | [canon-eos-1d-mark-iii-firmware-tools](https://github.com/ocf-archive/canon-eos-1d-mark-iii-firmware-tools) |
| **EOS-1D Mark IV** | Dual DIGIC 4 | `1D400115.FIR` | `READ-ONLY` | v4-XOR updater decrypted (DryOS, 16,137 Ghidra fns; main fw AES-128-CBC ROM key) | [canon-eos-1d-mark-iv-firmware-tools](https://github.com/ocf-archive/canon-eos-1d-mark-iv-firmware-tools) |
| **EOS-1Ds Mark III** | Dual DIGIC III | `1DS30123.FIR` | `READ-ONLY` | v4-XOR updater decrypted (VxWorks, 16,925 Ghidra fns; main fw AES-128-CBC ROM key) | [canon-eos-1ds-mark-iii-firmware-tools](https://github.com/ocf-archive/canon-eos-1ds-mark-iii-firmware-tools) |
| **EOS 500D / Rebel T1i / Kiss X3** | DIGIC 4 | `E7KR6112.FIR` | `READ-ONLY` | v4-XOR updater decrypted (DryOS, 13,581 Ghidra fns; main fw AES-128-CBC ROM key) | [canon-eos-500d-firmware-tools](https://github.com/ocf-archive/canon-eos-500d-firmware-tools) |
| **EOS 50D** | DIGIC 4 | `50D00109.FIR` | `READ-ONLY` | v4-XOR updater decrypted (DryOS, 14,373 Ghidra fns; main fw AES-128-CBC ROM key) | [canon-eos-50d-firmware-tools](https://github.com/ocf-archive/canon-eos-50d-firmware-tools) |
| **EOS 5D Mark II** | DIGIC 4 | `5D200212.FIR` | `READ-ONLY` | v4-XOR updater decrypted (DryOS, 16,117 Ghidra fns; main fw AES-128-CBC ROM key) | [canon-eos-5d-mark-ii-firmware-tools](https://github.com/ocf-archive/canon-eos-5d-mark-ii-firmware-tools) |
| **EOS 7D** | Dual DIGIC 4 | `7D000206.FIR` | `READ-ONLY` | v4-XOR updater decrypted (DryOS, 16,955 Ghidra fns; main fw AES-128-CBC ROM key) | [canon-eos-7d-firmware-tools](https://github.com/ocf-archive/canon-eos-7d-firmware-tools) |

</details>
