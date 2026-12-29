<h1 align="center">Prism</h1>

<p align="center"><b>See what a desktop app and a website can actually read about your machine — side by side, locally, with nothing uploaded.</b></p>

<p align="center">
Go + vanilla JavaScript · two isolated loopback origins · privacy mask on by default · Windows / Linux / macOS
</p>

<p align="center">
  <a href="https://github.com/Zeray-World/Prism/releases"><img src="https://img.shields.io/badge/Download-Prism.exe-8957ff?logo=windows&logoColor=white" alt="Download Prism.exe"></a>
  <img src="https://img.shields.io/badge/Go-1.26%2B-00ADD8?logo=go&logoColor=white" alt="Go 1.26+">
  <img src="https://img.shields.io/badge/Frontend-Vanilla%20JS-f7df1e?logo=javascript&logoColor=black" alt="Vanilla JavaScript">
  <img src="https://img.shields.io/badge/Network-offline%20by%20default-brightgreen" alt="Offline by default">
  <img src="https://img.shields.io/badge/License-MIT-green" alt="License MIT">
</p>

<p align="center">
  <img src="docs/screenshots/desktop-overview.png" width="900" alt="Prism desktop mode showing 79 directly readable items, permission filters and collapsible detail groups">
</p>

---

## 中文速览

Prism 是一个跑在本机的「隐私暴露检测」小工具：它把**桌面程序能读到什么**和**网页能看到什么**分成两个互不串数据的世界，摆在你面前逐项对照。

- **下载即用**：从 [Releases](https://github.com/Zeray-World/Prism/releases) 下载 `Prism.exe`（Windows x64），双击运行即可。无需安装、无需管理员权限，也不需要 Python 或 Go 环境。程序未做商业代码签名，SmartScreen 拦截时选择「仍要运行」。
- **怎么用**：双击后保留弹出的控制台窗口（不要关），程序会自动用默认浏览器打开一个带一次性密钥的本机私密链接。左上角在「桌面应用」和「浏览器网页」之间切换；用完关掉那个窗口，或在窗口里按 `Ctrl+C`。
- **三个核心功能**：环境检测（桌面 / 网页两套指标）、右上角「地区检测」（把语言和时区等习惯与目标国家地区对照）、「平台视角」（Claude / Gemini / ChatGPT 网页版的公开地区政策对照）。
- **默认不联网**：不点「联网检测」就不会发出任何网络请求。隐私遮罩默认开启，会遮住主机名、完整 IP 和指纹摘要等标识；即使开了遮罩，导出的报告也请谨慎分享。

---

## Why this exists

Every website can read a surprising amount about you, and a native desktop program can read far more. Most "what can sites see?" pages only show you the browser half — and quietly send your fingerprint to their server to render the report.

Prism runs **on your own machine** and keeps the two worlds separate:

1. A **desktop origin** backed by a small Go program that queries the OS directly.
2. A **browser origin** on a *separate* random loopback port with no desktop API at all.

They never share storage or read each other's results. When you open the "Region comparison" dialog, the browser side runs on its own origin and passes back only coarse region settings, item counts, and — only if you explicitly opt in — the country code of your exit IP. Your local data never leaves the page unless you click an export button or opt in to the public IP lookup.

## Features

- **Two genuinely separate views.** Desktop mode inspects OS version, hardware, network interfaces, folder access permissions, locale and process identity. Browser mode inspects Navigator, Intl, screen & media queries, WebGL/Canvas/audio fingerprints, storage and permissions. Switching tabs runs that mode's own scan instead of copying the other side's numbers.
- **Three honest permission states.** Every item is labelled **直接可读** (directly readable), **需额外授权** (needs user permission or extra consent) or **无法获取** (unavailable, blocked or unverified). Counts measure what is readable, not how "unsafe" you are.
- **Privacy mask on by default.** Hostnames, full IP addresses and fingerprint hashes are hidden in the UI until you flip the switch. Exported JSON follows the mask toggle.
- **Region comparison ("地区检测").** Compare your language, region format, time zone, number/date/currency formatting and optional exit-IP country against a target country — separately for desktop and browser. Your self-statement (e.g. "中国人") is shown only in the dialog, never scored, never saved and never uploaded.
- **Desktop vs. browser diff.** One click shows where the two views differ, with filters for *different*, *not counted*, *matched* and more. Export a Chinese TXT report that excludes your self-statement and full IP.
- **Platform view ("平台视角").** Switch between Claude, Gemini and ChatGPT web policies and compare each item against what Prism can see locally — labelled *官方规则* (official policy), *已公开* (disclosed collection) or *合理推测* (reasonable inference). Opens policy links in a separate tab; never logs into any service.
- **Plain-language or technical.** Plain explanations by default, a **显示技术细节** toggle for raw field names, `/` to focus search, and permission filters to narrow the list.

<p align="center">
  <img src="docs/screenshots/browser-mode.png" width="900" alt="Prism browser web mode showing browser-level readable items only">
</p>

## Region comparison

Type what you consider yourself (optional) and pick a target country or region. By default **no network request is made** — the whole comparison runs on local settings.

| Group | Desktop app · up to 11 items | Browser web · up to 12 items |
|---|---|---|
| Language | Windows display language, macOS preferred language or Linux UI language | Browser preferred language (`navigator.languages`) |
| Region | System regional format country/region code | Region code inferred from web date formatting |
| Time | Current UTC offset and system time zone ID | Current UTC offset and JS time zone name |
| Format habits | Date order, 12/24-hour clock, first day of week, decimal/grouping separators, currency code | Date order, 12/24-hour clock, first day of week, decimal/grouping separators, calendar and numbering system |
| Network | Exit-IP country observed by the desktop Go HTTP client *(opt-in)* | Exit-IP country observed through the browser network stack *(opt-in)* |

**How scoring works.** Each group with data gets a match ratio; the ratios of available groups are averaged with equal weight. Missing items neither add nor subtract points. If fewer than two groups have data, no score is given. Hardware, fingerprints and your self-statement never affect the score.

Reference data uses Unicode CLDR 47 (official / de facto official / regional official languages and languages with ≥20% usage share, plus Windows time-zone and currency mappings) and IANA 2026c `zone.tab` (with live DST offsets via your local time rules).

<p align="center">
  <img src="docs/screenshots/region-compare.png" width="820" alt="Prism region comparison dialog showing match percentage by group and item-by-item reasons">
</p>

## Platform view

The **平台视角** tab switches locally between Claude, Gemini and ChatGPT web views. It lists what each provider publicly says it collects (IP, ASN, language, time zone and regional policies) alongside the values Prism can see in your current mode, so you can see the gap between *what a site says it uses* and *what your settings look like*. Lists are a public-policy snapshot checked on **2026-12-29** (including the note that Gemini web in mainland China is limited to Workspace), not a live eligibility check.

<p align="center">
  <img src="docs/screenshots/platform-view.png" width="900" alt="Prism platform view comparing Claude policy disclosures with local browser values">
</p>

## What it checks and how far it goes

Desktop scans rely on Go and `gopsutil/v4`, with small native helpers on Windows (`native_windows.go`) and Linux/macOS (`native_unix.go`):

- **Operating system & hardware:** OS version, architecture, uptime, CPU model and core counts, memory size, physical disk capacities, display adapters (platform-dependent).
- **Local network:** network interface count and link status, interface addresses — only local metadata, never active probing of other machines.
- **File access scope:** checks whether fixed common folders (Desktop, Documents, Downloads, etc.) can be opened by the current user. On Windows it requests a directory handle and closes it immediately, skipping non-fixed drives and reparse points. **It never walks directories, never reads file contents, and never test-writes.**
- **Identity & permissions:** current username/UID/SID context and what capabilities would require extra user consent.
- **Browser web:** uses standard Web APIs (`Navigator`, `Intl`, media queries, WebGL, offline audio, Canvas, Storage, Permissions). Media devices are **counted only** — Prism never opens a camera or microphone stream, never requests geolocation or clipboard access, and never triggers a new permission prompt. The decorative fingerprint illustration on the card is drawn by a fixed algorithm and is not a scan of your fingerprint.

## Privacy and data boundaries

- **Loopback only, random ports.** Prism listens exclusively on `127.0.0.1` on two ephemeral ports chosen by the OS. No firewall rule, admin right or open LAN port is required.
- **Session key in the URL fragment.** The desktop link looks like `http://127.0.0.1:<port>/#<random-key>`. The fragment is never sent in an HTTP request; on load the page moves it into `sessionStorage` and strips it from the address bar. The browser origin never receives this key.
- **Strict API checks.** `/scan` and `/network` only exist on the desktop origin and require `POST`, a matching `Origin` header, and an `X-Prism` key compared in constant time. The `Host` header must match the bound address, and responses carry `Content-Security-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy` and `Referrer-Policy: no-referrer`.
- **Optional network lookup.** Clicking **联网检测** (or ticking the IP checkbox in Region comparison) makes a request to [IPQuery](https://ipquery.io/developers/api) (`api.ipquery.io`) for the caller's public IP, ASN/ISP and country/VPN flags. Your local report, file data and fingerprints are not sent. Results from the desktop client and the browser may differ if a proxy or VPN splits their traffic.
- **No background collection.** The program writes no telemetry logs or report files to disk. JSON and TXT exports are created only when you click export, in your browser's download flow.

## What it deliberately does not claim

- **A 100% match score does not prove where you live or who you are.** Language and format settings are preferences; many people share them across borders. Hardware and fingerprints are excluded from scoring precisely because they do not map cleanly to nationality.
- **"Not listed as VPN" does not prove you are not using a VPN.** IPQuery's ASN, location and risk flags come from third-party databases and can be outdated. Residential, mobile, datacenter and enterprise labels are inferences from available clues.
- **Masking is not anonymity.** Even with the mask on, a combination of hardware, locale and time zone can narrow down a machine. Share exported reports with the same care as screenshots.
- **Folder access checks are folder-level.** Subdirectory ACLs, per-file permissions, sandboxes and antivirus software can still restrict access inside a folder Prism can open.
- **Prism does not protect against malware already running as you.** It shows what ordinary local APIs expose; it does not harden the OS, spoof fingerprints, modify network settings or bypass service restrictions. Claude policy eligibility is also subject to Anthropic's location and organization terms — always refer to the official pages linked in the app.

## Requirements

- **Run prebuilt binary:** Windows 10/11 x64 (`Prism.exe`). Linux x64, macOS Apple Silicon and macOS Intel binaries can be cross-compiled with the release script (Linux/macOS users run `./Prism` in a terminal).
- **Build from source:** Go **1.26.2+** (see `go.mod`) and Python **3.10+** (build scripts use only the Python standard library). First build needs network access to download Go modules in `go.mod` (`gopsutil/v4`, `golang.org/x/sys`).

## Quick start

**Windows (prebuilt, recommended)**

1. Download `Prism.exe` from [Releases](https://github.com/Zeray-World/Prism/releases).
2. Double-click it. Keep the console window open.
3. If your browser does not open automatically, copy the full `http://127.0.0.1:.../#...` link printed in that window into a browser on the **same computer**. Do not share this link — the fragment is the session key.
4. Close the console window or press `Ctrl+C` when finished.

**Command line flags**

```sh
Prism.exe -no-open    # Print the private local URL only, do not launch a browser
./Prism -no-open      # Linux / macOS
```

**Standalone browser page (no desktop data)**

`scripts/release.py` also produces `Prism-Browser.html`, a single self-contained HTML file that runs browser-only detection. Note that `file://` origins have different browser permissions and cannot reach the desktop scan API. The release script additionally builds an offline HTML downloader (`Prism-Downloader.html`) that embeds the Windows build, web page and source zip directly in the page for offline transfer via Notepad.

## Build from source

`main.go` embeds three generated HTML documents with `//go:embed`, so run the assembler script before `go build` or `go run`:

```sh
python scripts/build.py     # generates ui/browser.html, ui/desktop.html, ui/probe.html
go test ./...
go run .                    # or: go run . -no-open
```

The generated `ui/*.html` files are git-ignored; edit the sources in `ui/*.js`, `ui/*.css` and `ui/index.tmpl` and re-run `scripts/build.py` to rebuild them. On Windows replace `python` with `py -3` if needed.

### Cross-platform release packages

```sh
python scripts/release.py
```

This runs `go test ./...`, cross-compiles with `CGO_ENABLED=0` for Windows x64, Linux x64, macOS Apple Silicon and macOS Intel, and writes to `dist/`:

- `Prism-Windows-x64.zip`, `Prism-Linux-x64.zip`, `Prism-macOS-AppleSilicon.zip`, `Prism-macOS-Intel.zip` — each containing the binary, `README.txt` (rendered from this file) and `THIRD_PARTY.txt`.
- `Prism-Browser.html` — the standalone web-only page.
- `Prism-Source.zip` — source archive.
- Offline Notepad-compatible downloader HTML with embedded base64 payloads and SHA-256 hashes for copy-integrity checks (built-in hashes detect copy corruption, not publisher identity).

### Optional UI tests

UI tests use Python Playwright + Chromium on Linux and run against **synthetic network responses**, not the real IP service:

```sh
CHROMIUM=/path/to/chromium python3 scripts/smoke.py dist/targets/linux-amd64
CHROMIUM=/path/to/chromium python3 scripts/compare_test.py dist/targets/linux-amd64
```

Region reference tables (`ui/reference.js`) are already committed. You only need `python3 scripts/reference.py /path/to/cldr-core /usr/share/zoneinfo` when refreshing CLDR or tzdata — verify the versions and language rules afterwards.

## Project layout

```
.
├── main.go               HTTP servers, loopback listeners, session auth, embedded pages, IPQuery proxy
├── scan.go               Cross-platform scan groups and item helpers (gopsutil/v4)
├── native_windows.go     Windows folder ACL handles, display language, locale, volume, identity
├── native_unix.go        Linux & macOS folders, locale, defaults read (macOS), hardware helpers
├── main_test.go          Go unit tests
├── go.mod / go.sum       Go module definition (module prism.local/app)
├── ui/
│   ├── index.tmpl        Shared HTML shell with @@TOKEN@@ placeholders
│   ├── style.css         Main theme (dark purple dashboard)
│   ├── compare.css       Region comparison dialog styles
│   ├── desktop.js        Desktop-origin client (session key in sessionStorage, /scan & /network calls)
│   ├── browser.js        Browser Web API probes and fingerprint collectors
│   ├── probe.js          Cross-origin probe payload for the comparison iframe
│   ├── app.js            Rendering, filtering, privacy mask, exports, tabs
│   ├── compare.js        Region comparison form, scoring views, diff and TXT report
│   ├── network.js        Public network lookup UI and confirmation flow
│   ├── platform.js       Claude / Gemini / ChatGPT policy view
│   ├── regions.js        Country / region metadata helpers
│   ├── reference.js      CLDR 47 and IANA 2026c reference tables
│   ├── reading.js        Plain-language explanations and technical details
│   ├── art.js            Deterministic decorative fingerprint illustration
│   └── icons.svg / logo.svg / map.svg
└── scripts/
    ├── build.py          Assembles ui/*.html from template + JS/CSS (stdlib only)
    ├── release.py        Cross-compile, zip packages and build offline downloader
    ├── smoke.py          Optional Playwright smoke tests
    ├── compare_test.py   Optional Playwright comparison isolation tests
    ├── reference.py      Regenerates reference.js from CLDR + zoneinfo sources
    └── downloader.tmpl   Offline HTML downloader template
```

## License

MIT License (see `LICENSE`). Third-party components (Go runtime, `gopsutil`, Lucide icons, Simple Icons brand marks and the Natural Earth map) retain their own licenses — see `THIRD_PARTY.txt` for full notices. Brand names and logos of Claude, Gemini and ChatGPT belong to their respective owners and are shown for identification only.
