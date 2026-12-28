<div align="center">
  <img src="./docs/assets/logo-rounded.png" alt="ChronoNav" width="76" height="76" />

  <h1>ChronoNav</h1>
  <p><strong>Navigate long Gemini chats with an interactive timeline and native timestamps.</strong></p>

  <div>
    <img src="https://img.shields.io/chrome-web-store/v/phcknoabakcbekcpfghehngmpgaodabd?style=flat-square&logo=googlechrome&logoColor=white&label=Chrome%20Web%20Store&color=4285F4" alt="Chrome Web Store" width="166" height="20" />
    <img src="https://img.shields.io/badge/Users-1%2C000%2B-34A853?style=flat-square" alt="1,000+ Users" width="90" height="20" />
    <img src="https://img.shields.io/badge/Manifest-V3-0F9D58?style=flat-square" alt="Manifest V3" width="78" height="20" />
    <img src="https://img.shields.io/badge/Privacy-Zero%20Tracking-5F6368?style=flat-square" alt="Zero Tracking" width="134" height="20" />
    <img src="https://img.shields.io/badge/License-MIT-F4B400?style=flat-square" alt="MIT License" width="78" height="20" />
  </div>

  <br />

  <div>
    <strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a>
    &nbsp;|&nbsp;
    <a href="https://chromewebstore.google.com/detail/phcknoabakcbekcpfghehngmpgaodabd"><strong>Install Extension</strong></a> ·
    <a href="./PRIVACY.md">Privacy Policy</a> ·
    <a href="./CHANGELOG.md">Changelog</a>
  </div>

  <br />

  <img src="./docs/assets/timeline-overview.png" alt="ChronoNav timeline sidebar inside a Gemini conversation" width="92%" />
</div>

---

## Overview

Long sessions in [Gemini](https://gemini.google.com/) run into two recurring friction points: finding an earlier prompt or error log in a 50-turn thread requires endless scrolling, and Gemini's web UI still hides per-message timestamps—leaving you with no visual record of *which day* or *what time* each turn happened.

**ChronoNav** is a lightweight, 100% local-first Chrome extension trusted by **1,000+ users** on the Chrome Web Store to solve both without touching your prompts:

| Capability | Default | What it does |
| --- | --- | --- |
| **Interactive Timeline** | Always ready | Builds a live, clickable outline of your prompts along the right edge of Gemini with real-time scroll tracking and single-step controls. |
| **Show Timestamps** | **Off** (opt-in) | Reads Gemini's own native turn timestamps locally and displays each message's local date and time on the timeline—**zero prompt modification**, keeping mobile chats and titles completely clean. |

---

## Key Features

### 1. Conversation Timeline & Viewport Sync

- **One-click turn jumping** — Every prompt you send becomes a colored node on the right sidebar. Click any node to smooth-scroll directly to that turn.
- **Live scroll tracking** — As you read through a thread, ChronoNav highlights and centers the active node automatically.
- **Step-by-step controls** — Minimalist **Previous / Next** chevrons at the top and bottom of the rail let you move turn by turn without scroll-wheel fatigue.
- **Auto-collapsing Material 3 UI** — Adapts natively to Gemini's light and dark themes with matching rounded corners. When idle or while you type, the panel tucks into an unobtrusive column of colored dots and expands smoothly on hover or keyboard focus.
- **Route-aware & split-panel friendly** — Appears only on actual chat surfaces (`/app`, `/gem`, and navigation-only mode on `/agent`), stays completely hidden on non-chat pages (Library, Images, Scheduled, Students, etc.), shifts left smoothly when the Agent Activity panel opens, and auto-hides in narrow columns so it never overlaps your messages.
- **Accessible by design** — Exposes a proper navigation landmark (`role="navigation"`), readable `aria-label` attributes, and full keyboard focus expansion.

### 2. Native Timestamps on the Timeline (Zero Prompt Changes)

- **One-click clock toggle (off by default)** — Keep the timeline distraction-free by default, or click the top clock icon (or toolbar popup switch) anytime to reveal when each message was sent.
- **Zero prompt mutation & 100% clean across devices** — ChronoNav passively parses the `[seconds, nanos]` turn timestamps already delivered by Gemini's conversation history payload (`hNvQHb`). Your outgoing prompts are **never** altered, so the Gemini mobile app and auto-generated chat titles stay completely clean.
- **Works retroactively on all threads** — Because timestamps come from Gemini's native turn metadata, turning the clock on immediately reveals local dates and times even for old conversations and messages originally sent from mobile.
- **Live minute / second precision** — Switch between **Minute** (`HH:mm`, default) and **Second** (`HH:mm:ss`) for today's turns in the popup (`MM-DD` for earlier turns this year, `YYYY-MM-DD` across years).
- **Backward-compatible with v1.0–v1.1.0 threads** — Older threads that still contain legacy `[System Time: ...]` prefixes continue to have those prefix rows cleanly hidden in Gemini's desktop Luminous DOM.

---

## Recent Updates & Why v1.1.1 Changed Architecture

Full history is tracked in [CHANGELOG.md](./CHANGELOG.md). Here is what changed across recent releases—and **why v1.1.1 moved away from prompt injection**:

- **v1.1.1 (2026-12-28) — From Prompt Injection to Read-Only Native Timestamps**
  - **Why we changed:**
    1. *Gemini now has built-in system clock awareness:* Live testing confirmed that Gemini `/app` now knows the current date and minute natively in its system context without requiring prompt-injected timestamps for basic temporal queries.
    2. *Cross-device cleanliness:* Prepending `[System Time: ...]` into user prompts meant the raw prefix showed up visibly in the Gemini iOS/Android app (where desktop extensions cannot hide DOM elements) and occasionally leaked into conversation titles, while Gemini's newer Luminous bubble markup (`p.query-text-line > span`) also required tighter line-level DOM hiding.
    3. *Native timestamps already exist under the hood:* Gemini's own `batchexecute` (`hNvQHb`) history response already includes exact server `[seconds, nanos]` timestamps mapped 1-to-1 to each turn's `div.conversation-container[id]`.
  - **What changed:** Kept the exact same user-facing clock icon workflow (click to show times, click to hide), switched `inject.js` to **100% read-only native timestamp parsing** with zero outgoing request modification, unlocked instant timestamps for all historical and mobile-sent chats, and updated Luminous DOM hiding for legacy `[System Time: ...]` threads.
- **v1.1.0 (2026-12-22) — Gemini Agent (`/agent`), Route Scoping & Material 3 Polish**
  - Added timeline navigation for Gemini's `/agent` view (navigation-only mode, split-panel offset tracking, and narrow-column auto-hide), hid ChronoNav on non-chat routes (`Images`, `Library`, `Scheduled`, `Students`, `/gems` gallery), and aligned panel radii and hover shadows with Material 3.
- **v1.0.1 (2026-10-29) — Timeline Label Deduplication & Batched Session Handling**
  - Prevented Gemini's screen-reader heading from duplicating visible timeline labels, handled batched first-message sends, and expanded store privacy disclosures.

---

## Installation

### Chrome Web Store (Recommended)

1. Install **[ChronoNav — Timeline for Gemini](https://chromewebstore.google.com/detail/phcknoabakcbekcpfghehngmpgaodabd)** from the Chrome Web Store.
2. Open or refresh [gemini.google.com](https://gemini.google.com/). The timeline rail appears automatically on the right.
3. *(Optional)* Click the clock icon at the top of the timeline — or the ChronoNav toolbar icon — whenever you want to display per-turn timestamps.

<details>
<summary><strong>Install from source (Developer Mode)</strong></summary>

<br />

1. Clone or download this repository.
2. Open `chrome://extensions/` in Chrome and enable **Developer mode** in the top-right corner.
3. Click **Load unpacked** and select the repository root containing `manifest.json`.
4. Refresh `https://gemini.google.com/`.

</details>

---

## Privacy & Permissions

ChronoNav is engineered with a strict minimal-permission, zero-telemetry, read-only architecture:

| Scope | Usage & Boundary |
| --- | --- |
| `https://gemini.google.com/*` | Runs only on the Gemini web app to read loaded conversation DOM and Gemini's own in-page turn timestamp metadata locally. Never modifies outgoing prompts and runs on no other websites. |
| `storage` | Saves local UI preferences (clock toggle state, minute/second precision, sidebar collapse state) on your device. Never synced externally. |
| **Zero telemetry & zero mutation** | No analytics, no tracking pixels, no ads, no remote code, no prompt rewriting, and no developer-operated servers. |

ChronoNav does **not** request `tabs`, `cookies`, `history`, sync storage, or `<all_urls>`. Read the full [Privacy Policy](./PRIVACY.md) for complete details.

---

## FAQ

<details>
<summary><strong>Will messages I send show any timestamp prefix on the Gemini mobile app?</strong></summary>

<br />

No. Starting in v1.1.1, ChronoNav never injects `[System Time: ...]` into your prompts. Every message you send stays 100% unmodified in the Gemini mobile app, on other computers, and in auto-generated chat titles. (Older conversations sent with v1.0–v1.1.0 while injection was active retain their historical text on Google's servers, and ChronoNav continues to hide those legacy prefixes cleanly on desktop.)

</details>

<details>
<summary><strong>Do older conversations and mobile-sent messages show timestamps too?</strong></summary>

<br />

Yes. Because ChronoNav reads the native `[seconds, nanos]` creation timestamp returned by Gemini when loading a thread, toggling the clock icon on immediately shows local dates and times for historical conversations and turns sent from mobile—without fabricating timestamps.

</details>

<details>
<summary><strong>Does ChronoNav expand Gemini's context window?</strong></summary>

<br />

No. ChronoNav indexes the user prompts currently loaded in the page DOM for instant visual navigation and formats turn timestamps locally; model token limits remain managed by Gemini.

</details>

---

## Architecture & Development

ChronoNav uses a **zero-build-step** Manifest V3 codebase with no third-party runtime dependencies:

| Path | Responsibility |
| --- | --- |
| `manifest.json` | MV3 manifest (`document_start` isolated + `MAIN` world scripts), narrow `gemini.google.com` host scope, and `storage` permission |
| `content.js` | Isolated-world DOM observer, timeline rendering, `conversation-container[id]` timestamp binding, scroll sync, theme detection, and legacy prefix hiding |
| `inject.js` | Read-only main-world listener parsing native `[seconds, nanos]` turn timestamps from `batchexecute` (`hNvQHb`) and SSR init data—never mutates outgoing requests |
| `sidebar.css` | Material 3 light/dark glassmorphism rail, idle dot-collapse transitions, and first-run notice |
| `popup.html` / `popup.js` / `popup.css` | Toolbar settings popup for the Show Timestamps toggle and minute/second precision |
| `_locales/` | Localized UI and store strings (`en` and `zh_CN` via `chrome.i18n`) |
| `scripts/` | Node regression & stress suites (`scripts/test-*.cjs`) and clean Chrome Web Store packager (`scripts/package.ps1`) |

### Validation & Packaging

```powershell
# Run syntax checks and regression tests
node --check content.js
node --check inject.js
node --test scripts/test-p0-label.cjs scripts/test-process-session.cjs scripts/test-agent-view.cjs

# Package runtime-only ZIP into dist/ for Chrome Web Store upload
powershell -ExecutionPolicy Bypass -File .\scripts\package.ps1
```

Contributions, bug reports, and feature discussions are welcome via [GitHub Issues](https://github.com/ThisIsSophieZ/ChronoNav/issues). Please review [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request. For private security or privacy disclosures, email `hi@thebrownielab.com` or see [SECURITY.md](./SECURITY.md).

---

## Disclaimer & License

ChronoNav is an independently developed browser extension and is not affiliated with, endorsed by, or sponsored by Google or Gemini.

Released under the [MIT License](./LICENSE) © ThisIsSophieZ.
