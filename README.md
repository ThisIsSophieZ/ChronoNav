<div align="center">
  <img src="./docs/assets/logo-rounded.png" alt="ChronoNav" width="76" height="76" />

  <h1>ChronoNav</h1>
  <p><strong>Instant timeline navigation and optional time context for Gemini.</strong></p>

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

Long sessions in [Gemini](https://gemini.google.com/) run into two recurring friction points: finding an earlier prompt or constraint in a 50-turn thread requires endless scrolling, and resuming a thread hours later leaves the model with no reliable sense of elapsed real-world time.

**ChronoNav** is a lightweight, local-first Chrome extension trusted by **1,000+ users** on the Chrome Web Store to solve both:

| Capability | Default | What it does |
| --- | --- | --- |
| **Interactive Timeline** | Always ready | Builds a live, clickable outline of your prompts along the right edge of Gemini with real-time scroll tracking and single-step controls. |
| **Time Context** | **Off** (opt-in) | Prepends a minimal local timestamp and numeric UTC offset to outgoing prompts so Gemini can reason accurately about *"now"*, *"half an hour ago"*, and *"yesterday"*. |

---

## Key Features

### 1. Conversation Timeline & Viewport Sync

- **One-click turn jumping** — Every prompt you send becomes a colored node on the right sidebar. Click any node to smooth-scroll directly to that turn.
- **Live scroll tracking** — As you read through a thread, ChronoNav highlights and centers the active node automatically.
- **Step-by-step controls** — Minimalist **Previous / Next** chevrons at the top and bottom of the rail let you move turn by turn without scroll-wheel fatigue.
- **Auto-collapsing Material 3 UI** — Adapts natively to Gemini's light and dark themes with matching rounded corners. When idle or while you type, the panel tucks into an unobtrusive column of colored dots and expands smoothly on hover or keyboard focus.
- **Route-aware & split-panel friendly** — Appears only on actual chat surfaces (`/app`, `/gem`, and navigation-only mode on `/agent`), stays completely hidden on non-chat pages (Library, Images, Scheduled, Students, etc.), shifts left smoothly when the Agent Activity panel opens, and auto-hides in narrow columns so it never overlaps your messages.
- **Accessible by design** — Exposes a proper navigation landmark (`role="navigation"`), readable `aria-label` attributes, and full keyboard focus expansion.

### 2. Opt-in Time Context

<table>
  <thead>
    <tr>
      <th width="50%">Time Context: OFF (Default)</th>
      <th width="50%">Time Context: ON (Opt-in)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><img src="./docs/assets/time-context-off.png" alt="Without Time Context, Gemini guesses the current time" /></td>
      <td><img src="./docs/assets/time-context-on.png" alt="With Time Context enabled, Gemini reasons accurately with local time" /></td>
    </tr>
    <tr>
      <td>Without a clock anchor, the model has to guess or hallucinate what time it is and how long you have been working.</td>
      <td>With Time Context enabled, Gemini receives your exact local clock time and responds with accurate temporal reasoning.</td>
    </tr>
  </tbody>
</table>

- **Informed consent first** — Disabled by default. Nothing in your prompt is touched unless you explicitly turn Time Context on via the toolbar popup or the clock button atop the sidebar.
- **Configurable precision** — Choose **Minute** (`[System Time: 2026-06-18 21:34 +08:00]`, default) or **Second** (`[System Time: 2026-06-18 21:34:12 +08:00]`) for log and debugging workflows.
- **Minimalist payload** — Includes only the date, clock time, and numeric UTC offset. **Never** includes IANA city names, geolocation, account identifiers, or device fingerprints.
- **Clean desktop presentation** — ChronoNav hides the `[System Time: ...]` line inside Gemini's desktop message bubble to keep your chat clean, while displaying compact timestamps in the timeline rail. Toggling Time Context off stops injection immediately and hides all timestamps in the sidebar.

---

## Installation

### Chrome Web Store (Recommended)

1. Install **[ChronoNav — Timeline for Gemini](https://chromewebstore.google.com/detail/phcknoabakcbekcpfghehngmpgaodabd)** from the Chrome Web Store.
2. Open or refresh [gemini.google.com](https://gemini.google.com/). The timeline rail appears automatically on the right.
3. *(Optional)* Click the clock icon at the top of the timeline — or the ChronoNav toolbar icon — whenever you want to enable **Time Context**.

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

ChronoNav is engineered with a strict minimal-permission, zero-telemetry architecture:

| Scope | Usage & Boundary |
| --- | --- |
| `https://gemini.google.com/*` | Runs only on the Gemini web app to read loaded conversation DOM locally for the timeline and, **only when enabled**, prepend the local timestamp to your outgoing Gemini prompt. Runs on no other websites. |
| `storage` | Saves local UI preferences (`timeInjectionEnabled`, `timePrecision`, sidebar collapse state) on your device. Never synced externally. |
| **Zero telemetry** | No analytics, no tracking pixels, no ads, no remote code, and no developer-operated servers. |
| **Data flow disclosure** | ChronoNav initiates no separate network requests. When Time Context is on, the timestamp travels inside your normal prompt request to Google's Gemini service (which may use Google-operated backend hosts) and may be stored by Google as part of your conversation history. |

ChronoNav does **not** request `tabs`, `cookies`, `history`, sync storage, or `<all_urls>`. Read the full [Privacy Policy](./PRIVACY.md) for complete details.

---

## FAQ

<details>
<summary><strong>Why do some messages show a timeline node without a timestamp?</strong></summary>

<br />

Gemini's web DOM does not expose per-message timestamps for historical turns. ChronoNav displays timestamps only for prompts that carry a `[System Time: ...]` marker from when Time Context was active — it never fabricates timestamps. Messages sent while Time Context was off, from the mobile app, or from Chrome's built-in *Ask Gemini* side panel (where Chrome blocks third-party extensions) still get clickable navigation nodes without a time label.

</details>

<details>
<summary><strong>Is the timestamp completely invisible to Gemini or other devices?</strong></summary>

<br />

No. Hiding the `[System Time: ...]` prefix in the desktop chat bubble is purely a local presentation choice to reduce visual clutter. When enabled, the timestamp is part of the prompt text sent to Gemini and may appear in auto-generated chat titles or when viewing the thread on devices without ChronoNav installed.

</details>

<details>
<summary><strong>Does ChronoNav expand Gemini's context window?</strong></summary>

<br />

No. ChronoNav indexes the user prompts currently loaded in the page DOM for instant visual navigation and optionally supplies local clock context; model token limits remain managed by Gemini.

</details>

---

## Architecture & Development

ChronoNav uses a **zero-build-step** Manifest V3 codebase with no third-party runtime dependencies:

| Path | Responsibility |
| --- | --- |
| `manifest.json` | MV3 manifest, narrow host scoping (`gemini.google.com`), and `storage` permission |
| `content.js` | Isolated-world DOM observer, timeline rendering, active-turn scroll sync, theme detection, and settings bridge |
| `inject.js` | Main-world request interceptor for opt-in timestamp injection, fail-closed (`enabled: false`) by default |
| `sidebar.css` | Light/dark glassmorphism rail, idle dot-collapse transitions, and first-run consent notice |
| `popup.html` / `popup.js` / `popup.css` | Toolbar settings popup for Time Context toggle and minute/second precision |
| `_locales/` | Localized UI and store strings (`en` and `zh_CN` via `chrome.i18n`) |
| `scripts/` | Node regression suites (`scripts/test-*.cjs`) and clean Chrome Web Store packager (`scripts/package.ps1`) |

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
