# Changelog

## Unreleased

## v1.1.1 — 2026-12-28

### Read-only native turn timestamps and Luminous DOM prefix hiding

- **Changed:** Replaced outgoing prompt mutation in `inject.js` (`fetch` / `XMLHttpRequest` / `processSession` request body rewriting) with read-only parsing of Gemini's native `batchexecute` (`hNvQHb`) and SSR `AF_initDataCallback` `[seconds, nanos]` turn timestamps. Outgoing prompts are never modified, keeping the Gemini mobile app and auto-generated chat titles completely clean while allowing the timeline to display accurate local timestamps across historical and newly sent turns when the clock toggle is turned on.
- **Changed:** Preserved the familiar clock toggle and minute/second precision controls while unifying English and Simplified Chinese UI strings (`_locales/en` and `_locales/zh_CN`) to "Show timestamps" / "显示时间戳".
- **Fixed:** Updated `stripSystemTimePrefixFromDom` in `content.js` for Gemini's Luminous user-query DOM (`<p class="query-text-line"><span class="ng-star-inserted">...</span></p>`) so legacy `[System Time: ...]` lines hide the entire `<p>` row instead of leaving an empty `<p>` wrapper.

## v1.1.0 — 2026-12-22

### Narrow-column auto-hide and softer hover shadows

- Automatically fade out `#mate-sidebar` (`chrono-nav-narrow-hidden`) when the active chat column or right gutter is too narrow for the idle dot rail to sit clear of right-aligned user bubbles (e.g. when the Agent Activity split panel squeezes the transcript column), and restore it when space returns.
- Rebalanced horizontal padding between `.mate-list-container` (`8px`) and `.chrono-nav-toc-list` (`10px`, keeping `--gutter: 18px` unchanged) and softened `.chrono-nav-toc-btn:hover` elevation shadows so they no longer get hard-clipped on the left/right scroll boundaries.

### 2026-12-22 — Material 3 corner-radius polish

- Refined `sidebar.css` corner radii to match Gemini's Material 3 surfaces: `24px` outer glass container, `14px` concentric item highlights, `20px` first-run notice, and `9999px` pill action buttons.

### 2026-12-22 — Route-aware visibility and Time Context scoping

- **Changed:** Scope ChronoNav by Gemini route instead of showing a floating clock on non-chat surfaces:
  - `/app` and `/gem/<id>` (including multi-account `/u/<n>/...` paths): full timeline + opt-in Time Context.
  - `/agent` (including `/u/<n>/agent`): navigation-only mode — keeps the timeline rail while hiding the clock toggle and disabling Time Context capture/injection (Agent natively tracks time and heartbeats); tracks `chat-split-transcript-column` width via `--chrono-panel-offset` + `ResizeObserver` so ChronoNav smoothly shifts left of the opened Activity panel; offsets `--viewport-edge` to `34px` to clear Google's `24px` right-edge scrubber trigger and smoothly fades out when hovering that right edge while `[data-testid="vega-thread-scrubber-track"]` is mounted; hides completely when no user turns are present.
  - All other non-chat routes (`Library`, `Images`, `Scheduled`, `Students`, `Videos`, `Labs`, `/gems` gallery, etc.): hide the sidebar completely and skip Time Context injection in both `content.js` and `inject.js`.
- **Validation:** `node --check content.js`, `node --check inject.js`, `git diff --check`, and `node --test scripts/test-p0-label.cjs scripts/test-process-session.cjs scripts/test-agent-view.cjs` pass 15/15. Live Chrome reload verified by user.

### 2026-12-22 — Gemini Agent (/agent) timeline navigation support

- **Cause:** Gemini's `/agent` view mounts a React/Base-UI/Lexical island outside `<chat-window>`, rendering user turns as `<div data-test-id="user-query">` inside `[data-chat-scrollport]` and unmounting the prior `<chat-window>`. The old observer stayed attached to the detached `<chat-window>`, leaving stale items from previous chats, while direct navigation to `/agent` matched zero `<user-query>` tags.
- **Fixed:** Observe `document.documentElement` with URL-change reset (`popstate` + lightweight URL polling) to clear stale items on SPA transitions; add `[data-test-id="user-query"]`, `[data-testid="user-prompt-content"]`, `[data-chat-scrollport]` / `[data-testid="vega-shell"]`, and the Lexical composer (`[data-test-id="prompt-input"]` / `[data-lexical-editor="true"]`) selectors so timeline rendering, click-to-jump, scroll tracking, and input-focus auto-collapse work on `/agent`. Isolate per-node parsing, prefix stripping, and rendering with `try/catch` so unexpected Agent DOM nodes cannot break sibling items.
- **Validation:** `node --check content.js`, `node --check inject.js`, and `node --test scripts/test-p0-label.cjs scripts/test-process-session.cjs scripts/test-agent-view.cjs` pass 12/12. User confirmed live Chrome behavior on `/agent`.

### 2026-12-09 — README product refresh

- Refreshed `README.md` and `README.zh-CN.md` with a centered hero, product screenshots under `docs/assets/`, a Time Context off/on visual comparison, structured privacy/permission disclosures, and an FAQ covering untimed historical messages.
- No runtime code, permissions, version, or release ZIP contents changed in this documentation update.

## v1.0.1 — 2026-10-29

### 2026-10-29 — README release summary

- Added concise English and Chinese v1.0.1 summaries to the READMEs, including the submitted-for-review status, refresh persistence fix, timeline label improvement, and unchanged permissions.

### 2026-10-29 — prelaunch disclosure audit

- Clarified the privacy policy, store listing, and README wording: the opt-in timestamp travels in the normal request to Google's Gemini service, which may use Google-operated backend hosts. The extension's site access remains limited to `gemini.google.com`. The store guidance now explicitly discloses local website-content handling, requires full-bleed, unpadded screenshots, and includes replacement copy for the existing unqualified "no external servers" claim.
- No runtime code, permissions, version, or release ZIP contents changed in this documentation update.

### 2026-10-29 — processSession envelope follow-up

- Release smoke testing reproduced an intermittent missing persisted time after consecutive Enter sends: messages 3–5 lost the label after refresh, while messages 1–2 and 6–7 retained it. The failing sends reached the `processSession` XHR without a body rewrite.
- Kept the existing opt-in setting, System Time prefix, and exact prompt match. The `processSession` parser now accepts optional protobuf sibling fields and preserves them byte-for-byte while changing only the matched prompt leaf and its enclosing lengths.
- A new-chat first send used a two-part `processSession` batch after a 21-second delay: `req0` contained metadata and the prompt was in `req1`. The injector now checks each request part, changes only a unique exact prompt match, and retains the send snapshot for up to 60 seconds.
- Local validation: 9 focused tests pass, including optional fields, a new-chat batch, duplicate-match rejection, and editor-clear timing.
- Browser validation: with the single unpacked v1.0.1 QA extension enabled, a new-chat first message sent by button and a second message sent by Enter both had persisted System Time after refresh, one visible timeline time each, and hidden marker text in the visible message. With Time Context off, a third message had no marker or timeline time after refresh; turning it back on restored the first two times. One sidebar was present and no extension console errors were observed. The optional-field parser was covered by a focused test; the observed new-chat failure was the `req1` batch and delayed send.

### 2026-10-28 — Enter send timing follow-up

- Release smoke testing found one same-tab Enter send (`CN-SMOKE-MANUAL-04`) without a persisted System Time marker, while the preceding button send (`CN-SMOKE-MANUAL-03`) persisted. The later browser retest is recorded in the 2026-10-29 entry above.
- Preserved the send-time prompt across the input editor clearing before the outbound `processSession` XHR starts. Matching remains exact and expires after 15 seconds; other request formats and the marker position are unchanged.
- Local validation at that stage: 6 focused tests passed, including the editor-clear-before-XHR sequence. Subsequent browser findings and the final retest are recorded above.

### 2026-10-28 — Gemini processSession time injection

- Confirmed in a live Chrome Web Store v1.0.0 session that Gemini now sends plain-text prompts to `geminiweb-pa.clients6.google.com/v1/processSession` as Base64-encoded protobuf. The old injector does not handle that endpoint; both a new-chat first message and a second message had no System Time in the outgoing prompt, and their temporary timeline times disappeared after refresh.
- Added a narrow XHR handler for the observed plain-text envelope. It prepends the existing System Time marker, updates protobuf lengths, and leaves unrelated, malformed, or mismatched requests unchanged. The marker position, settings, and permissions remain unchanged.
- Bumped the extension to v1.0.1 and restored the previously agreed English extension description, which introduces the timeline before the optional time context. The Chinese description was already aligned and remains unchanged.
- Local validation: 5 focused tests pass, including UTF-8 length boundaries and unchanged-request guards; `node --check inject.js` and `git diff --check` pass.
- Browser validation: in Chrome with the unpacked QA build, a new-chat first message sent with the button and a second message sent with Enter both carried System Time in the outgoing `/v1/processSession` request. After each refresh, the corresponding historical `user-query` retained the marker and the timeline time remained visible. The visible message hid the marker, timeline labels appeared once, and only one ChronoNav sidebar was present. The live send bubble initially lacked the marker; Gemini hydrated it from history on refresh.

### 2026-10-28 — P0 timeline label baseline

- Restored the verified P0-only label fix from the original qa-p0-2026-10-27 test package. Timeline labels read visible message lines without repeating Gemini's screen-reader heading.
- Kept the v1.0.0 System Time prefix, request interception, opt-in setting, manifest version, and permissions unchanged. This candidate does not include the later suffix, send snapshot, or route-handoff changes.
- Local validation: node --test scripts/test-p0-label.cjs passed 2/2 after reproducing both failures on v1.0.0; node --check content.js passed. The restored runtime files are being compared with the original P0 package.
- Browser validation of the P0-only package remains outstanding. Local Gemini connectivity recovered later on 2026-10-28.
- Known limitation: the original prefix may still appear in Gemini-generated conversation titles.
