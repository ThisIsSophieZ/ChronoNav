# Release Checklist

Use this checklist before pushing a release to GitHub or submitting to the Chrome Web Store.

## Before pushing to GitHub

- [ ] Confirm `README.md` is English-first, links to `README.zh-CN.md`, and reflects current behavior.
- [ ] Confirm `LICENSE`, `PRIVACY.md`, `CONTRIBUTING.md`, `SECURITY.md`, and `CHANGELOG.md` are up to date.
- [ ] Confirm contact email is `hi@thebrownielab.com`.
- [ ] Confirm `.gitignore` excludes `dist/` and local-only working logs, and stage only intended release files (avoid committing untracked local drafts).
- [ ] Confirm no secrets, API keys, personal tokens, or private notes are committed.

## Before Chrome Web Store submission

- [ ] Run syntax checks and unit/stress tests:
  - `node --check content.js`
  - `node --check inject.js`
  - `node --test scripts/test-p0-label.cjs scripts/test-process-session.cjs scripts/test-agent-view.cjs`
- [ ] Run `powershell -ExecutionPolicy Bypass -File .\scripts\package.ps1`.
- [ ] Confirm the ZIP (`dist/chrononav-timeline-for-gemini-v<version>.zip`) has `manifest.json` at the root.
- [ ] Confirm `version` in `manifest.json` matches the release (`1.1.1`).
- [ ] Confirm Show timestamps is off by default.
- [ ] Confirm the extension only requests `storage` and `https://gemini.google.com/*`.
- [ ] Push updated `PRIVACY.md` to GitHub first so the live privacy policy URL reflects the latest date and read-only disclosure before reviewers open it.
- [ ] Update Chrome Web Store Developer Dashboard copy using `docs/store-listing.md` (and remove any outdated screenshot that depicts prompt-injected `[System Time: ...]`).
- [ ] Confirm Chrome Web Store contact email is verified: `hi@thebrownielab.com`.

## After Chrome Web Store approval

- [ ] Create a GitHub release tag (e.g. `v1.1.1`) matching the approved store build.
- [ ] Track feedback through GitHub Issues; keep zero analytics and zero telemetry.
