# Privacy Policy / 隐私政策

**Extension / 扩展名称:** ChronoNav - Timeline for Gemini
**Last updated / 最后更新:** 2026-12-28

[English](#english) · [简体中文](#简体中文)

---

## English

ChronoNav ("the extension") is an independent browser extension for the Gemini web
app (`https://gemini.google.com`). It is not affiliated with, endorsed by, or
sponsored by Google or Gemini. This policy explains exactly what the extension
does with your data.

### Summary

The developer does **not** collect, store, sell, or receive any of your personal
data. There are no analytics, no tracking, and no advertising components. All
processing happens **100% locally in your browser**. Starting in v1.1.1, ChronoNav
is strictly read-only with respect to your Gemini requests: it **never** modifies
the prompts you send to Gemini.

Timestamp display is **off by default** and can be toggled on or off anytime
from the extension popup or the in-page sidebar clock button.

### What the extension does locally

To provide its features, the extension performs the following entirely on your own
device:

- **Conversation outline.** The extension reads the text of user messages currently
  loaded in the page DOM solely to render the clickable navigation timeline on the
  right side of the page (and hides legacy `[System Time: ...]` prefixes in older
  conversations created with v1.0–v1.1.0 to keep your desktop view clean). Message
  text is never stored externally or transmitted anywhere.
- **Native message timestamps (opt-in display).** The extension passively reads
  per-turn creation timestamps already returned by Gemini's own conversation-loading
  responses in the page (along with the local send moment for newly sent messages
  before a page reload) and formats them in your browser's local time zone. When
  the clock toggle is off, timestamps remain hidden in the UI; when turned on, they
  are displayed locally inside the timeline sidebar. Outgoing Gemini requests and
  prompts are never modified.
- **Local preferences.** The extension stores interface and feature preferences
  (whether the outline is collapsed, whether time display is on, and minute/second
  display precision) using browser-provided local storage (`chrome.storage.local` /
  `localStorage`). These stay on your device and are never transmitted.

### Data collection

The extension collects **no** personally identifiable information, no browsing
history, no message content collected by the developer, no location data, no
credentials, and no usage analytics.

### Data sharing

The extension sends **no** data to the developer, to any analytics service, or to
any external server, and initiates no network requests of its own.

### Permissions

- **Host access to `https://gemini.google.com/*`** is used only to run the extension
  on the Gemini web app: to read loaded conversation DOM and Gemini's in-page turn
  timestamp metadata locally in order to render the timeline and optional message
  timestamps. The extension does not run on any other site.
- **`storage`** is used only to save your local feature preferences (time display
  on/off, minute/second precision) so they persist and stay in sync between the
  popup and the page. It is non-sensitive and stores no personal data.
- The extension does **not** request `tabs`, `cookies`, sync `storage`, or any other
  sensitive or broad permissions.

### Remote code

The extension contains no remote code. All scripts (`content.js`, `inject.js`,
`popup.js`) ship inside the extension package and are never fetched from any server
at runtime.

### Changes to this policy

If this policy changes, the updated version will be published at the same URL with a
revised "Last updated" date.

### Contact

Questions or concerns? Please open an issue:
https://github.com/ThisIsSophieZ/ChronoNav/issues

For privacy-sensitive questions, you can also email:
hi@thebrownielab.com

---

## 简体中文

ChronoNav（“本扩展”）是面向 Gemini 网页版（`https://gemini.google.com`）的
独立浏览器扩展。本扩展与 Google 或 Gemini 没有关联，未获得其认可、背书或赞助。
本政策清楚说明本扩展如何处理你的数据。

### 概述

开发者**不会**收集、存储、出售或接收你的个人数据。本扩展不包含任何分析、追踪或
广告组件。所有处理均在你的浏览器**纯本地**完成。自 v1.1.1 起，本扩展对发往 Gemini
的网络请求完全只读，**绝不修改**你发送给 Gemini 的任何提示词。

时间戳显示**默认关闭**，你可以随时通过扩展弹窗或页面侧栏顶部的时钟图标开启或关闭。

### 本扩展在本地所做的事

为实现功能，本扩展仅在你的设备本地完成以下处理：

- **对话大纲。** 本扩展读取页面 DOM 中当前已加载的用户消息文本，仅用于在页面右侧渲染
  可点击跳转的导航大纲（并对 v1.0–v1.1.0 旧版历史对话中可能残留的 `[System Time: ...]`
  前缀继续做本地界面隐藏，保持排版整洁）。消息文本绝不会被外传或上传到任何地方。
- **显示原生时间戳（按需开启）。** 本扩展仅在本地旁路只读解析 Gemini 页面自身加载
  对话历史时下发的每轮原生创建时间（在尚未刷新的新发轮次上辅以发送瞬间本地时刻占位），并按
  你浏览器的本地时区格式化。关闭时钟开关时，界面不显示时间；开启后，时间仅在右侧时间线中本地
  展示，**绝不改写任何发往 Gemini 的请求或提示词**。
- **本地偏好。** 本扩展使用浏览器提供的本地存储机制（`chrome.storage.local` /
  `localStorage`）记住界面与功能偏好（大纲折叠状态、时间显示开/关、分钟或秒显示精度）。
  这些数据仅保存在你的设备本地，绝不外传。

### 数据收集

本扩展**不收集**任何可识别个人身份的信息、浏览历史、由开发者收集的消息内容、地理位置、
账号凭据或使用分析数据。

### 数据共享

本扩展**不会把任何数据发送给开发者、分析服务或任何外部服务器**，也不会自行发起任何网络请求。

### 权限说明

- **`https://gemini.google.com/*` 的站点访问权限**仅用于在 Gemini 网页版上运行本扩展：
  在本地读取当前页面对话 DOM 与页面自身的轮次时间元数据，以渲染对话大纲与按需展示每轮时间。
  本扩展不会在任何其他网站运行。
- **`storage` 权限**仅用于保存你的本地功能偏好（时间显示开/关、分/秒精度），使其持久化并在
  弹窗与页面之间保持同步。该权限不敏感，也不存储任何个人数据。
- 本扩展**不申请** `tabs`、`cookies`、同步 `storage` 或任何其他敏感/宽泛权限。

### 远程代码

本扩展不包含任何远程代码。所有脚本（`content.js`、`inject.js`、`popup.js`）均随扩展包一同
发布，运行时绝不会从任何服务器拉取代码。

### 政策变更

若本政策发生变更，更新后的版本将发布在同一 URL，并更新“最后更新”日期。

### 联系方式

如有疑问，请提交 issue：
https://github.com/ThisIsSophieZ/ChronoNav/issues

如涉及隐私敏感问题，也可以发送邮件至：
hi@thebrownielab.com
