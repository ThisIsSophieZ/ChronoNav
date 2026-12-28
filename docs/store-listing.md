# Chrome Web Store Listing Copy / 商店上架文案（v1.1.1）

本文件为 Chrome Web Store 开发者后台（Developer Dashboard）各字段的可直接粘贴文案，
分中英双语，已按 v1.1.1「纯只读原生时间戳解析、零提示词修改」架构与商店字符数限制核对。

---

## 1. Product name / 名称

- 限制：最多 45 字符。
- English: `ChronoNav - Timeline for Gemini`
- 简体中文: `ChronoNav - Timeline for Gemini`
- short_name（工具栏/右键菜单显示）: `ChronoNav`

> 采用 “… for Gemini” 形式以规避「品牌名前缀可能被视为官方出品」的审核风险；`name` 31 字符，在 45 字符上限内。

---

## 2. Summary (short description) / 简介

- 限制：最多 132 字符，单行。

English（78 字符）:
```text
Navigate long Gemini chats with an interactive timeline and native timestamps.
```

简体中文（34 字符）:
```text
用互动时间线浏览 Gemini 长对话，直接在时间线上显示原生时间戳。
```

---

## 3. Category / 类别

- `Productivity`（生产力工具）。

---

## 4. Language / 默认语言

- 默认 `English`（同时通过 `_locales/en` 与 `_locales/zh_CN` 提供双语商店描述）。

---

## 5. Detailed description / 详细描述

### English（定稿）

```text
ChronoNav: Effortless Long-Chat Timeline & On-Demand Turn Timestamps for Gemini

Deep work in Gemini comes with two everyday frustrations: once a conversation grows into dozens of turns, finding an earlier prompt or error log means scrolling forever—and Gemini's web interface hides per-message timestamps, leaving you with no clear record of which day or what time each turn happened.

ChronoNav is a lightweight, 100% local-first extension built to solve both cleanly—without ever modifying your prompts.

✨ Core Features

- Subway-Map Timeline: Say goodbye to endless scrolling. ChronoNav builds a live, clickable timeline with colored nodes along the right side of Gemini. Click any node to smooth-scroll straight to that turn, and watch the active node highlight automatically as you read.

- Show Timestamps (off by default): Click the clock icon atop the timeline anytime to see each message's local date and time (minute or second precision for today's turns). ChronoNav reads Gemini's native turn timestamps locally—your outgoing prompts are never modified, so the Gemini mobile app and chat titles stay 100% clean, and even older or mobile-sent threads display accurate timestamps right away.

- Clean Material 3 UI & Smart Layout: Adapts natively to Gemini's light and dark themes. When idle or while you type, the sidebar tucks into a row of minimal dots and expands smoothly on hover or keyboard focus. Automatically shifts for split panels, hides in narrow columns, and stays out of the way on non-chat pages.

- Keyboard & Accessibility: Single-step Previous / Next navigation buttons, proper ARIA navigation landmarks, and clear accessible labels.

🛡️ Privacy Pledge

ChronoNav runs 100% locally in your browser:

- Zero Tracking, Zero Ads, Zero Prompt Mutation: No analytics, no ads, no external servers, and no modification of your Gemini requests.

- Minimal Permissions: Requests only non-sensitive local "storage" (to remember your toggle and precision preferences on your device) and site access limited strictly to gemini.google.com.

Disclaimer: ChronoNav is an independent third-party extension and is not affiliated with, sponsored by, or endorsed by Google or Gemini.
```

### 简体中文（定稿）

```text
ChronoNav：为 Gemini 提供丝滑长对话时间线导航，直接在时间线上显示原生时间戳

在 Gemini 网页版进行深度长对话时，常会遇到两个痛点：一是对话积累到几十轮后，想回头找某条指令或报错只能无休止地上下滚屏；二是网页界面默认不显示单条消息的发送时间，回看时很难分清某轮讨论发生在哪一天、几点几分。

ChronoNav 是一款采用纯本地只读架构的轻量级扩展，在绝不修改你任何提示词的前提下优雅解决这两个问题。

✨ 核心功能

- 地铁图式交互时间线 (Visual Timeline)
  告别滚轮疲劳。ChronoNav 会在页面右侧实时提取你的每轮提问，生成带彩色节点的“地铁图”时间线。点击任意节点即可平滑直达对应位置；滚动阅读时自动同步高亮当前所在轮次。

- 显示时间戳 (Show Timestamps)
  默认关闭，随时点击侧栏顶部时钟图标即可开启。ChronoNav 在本地读取 Gemini 对话自带的原生时间戳并按本地时区显示在时间线上（当天支持分钟级 / 秒级实时切换）。由于绝不修改你的提问内容，手机端 Gemini App 与对话标题 100% 干净，且过往所有历史老对话和手机发送的消息也能直接显示准确时间。

- 原生 Material 3 质感与智能避让
  完美适配 Gemini 深色与浅色主题。闲置或打字时自动收拢为极简圆点，悬停或键盘聚焦时优雅展开；打开分屏面板时自动左移，窄栏或非对话页面自动隐退，绝不遮挡消息气泡。

- 键盘与无障碍支持
  配备上下单步快速跳转按钮、标准 ARIA 导航地标与完整可读的无障碍标签。

🛡️ 开发者隐私承诺

ChronoNav 100% 在你的浏览器本地运行：

- 零追踪、零广告、零请求篡改：不包含任何统计分析或广告，不连接任何外部服务器，也不改写你发送给 Gemini 的任何请求或提示词。

- 最小权限：仅申请非敏感的本地 storage 权限（在设备本地保存开关与精度偏好）以及仅限 gemini.google.com 的站点访问权限，别无其他。

免责声明：ChronoNav 是由独立开发者构建的第三方扩展工具，与 Google 或 Gemini 没有任何官方关联、赞助或背书。
```

---

## 6. Single purpose / 单一用途（Privacy 选项卡必填）

English:
```text
ChronoNav provides an on-page interactive timeline to navigate user messages in Gemini conversations and optionally displays per-message local timestamps read from the loaded conversation.
```

简体中文:
```text
ChronoNav 为 Gemini 网页版对话提供页面内交互式消息导航时间线，并支持按需在本地展示每轮消息的发送时间。
```

---

## 7. Permission justifications / 权限使用理由（Privacy 选项卡必填）

### Host permission: `https://gemini.google.com/*`

English:
```text
The extension's entire functionality targets the Gemini web app. Host access to gemini.google.com is required solely to run content scripts on Gemini conversation pages that read the loaded conversation DOM and Gemini's in-page turn timestamp metadata locally to render the navigation timeline and optional message timestamps. Outgoing requests are never modified and the extension does not run on any other site.
```

简体中文:
```text
本扩展的全部功能均面向 Gemini 网页版。仅需 gemini.google.com 的站点访问权限在 Gemini 对话页运行内容脚本，于本地读取已加载的对话 DOM 与页面自身的轮次时间元数据以渲染导航时间线及按需展示消息时间。本扩展绝不修改外发请求，也不会在任何其他网站运行。
```

### Permission: `storage`

English:
```text
The extension uses chrome.storage.local only to persist the user's local UI preferences (whether timestamp display is on, minute/second precision, and outline state) on the device. It stores no personal data and is never transmitted off the device.
```

简体中文:
```text
本扩展仅使用 chrome.storage.local 在设备本地保存用户的界面偏好（时间显示开/关、分/秒精度等），不存储任何个人数据，也绝不离开设备外传。
```

---

## 8. Remote code / 远程代码（Privacy 选项卡）

- 答案：**No / 否**（所有脚本随包发布，运行时不拉取远程代码）。

---

## 9. Data usage disclosures / 数据用途声明（Privacy 选项卡）

按 Dashboard 勾选项作答：

- 是否收集或使用以下用户数据？
  - 个人身份信息 / 健康 / 财务 / 认证信息 / 个人通讯 / 位置 / 网页历史 / 用户活动：**均不勾选（不收集）**。
  - 网站内容（Website content）：**如实披露仅本地使用**（扩展在浏览器本地读取当前已打开的 Gemini 对话文本与轮次时间戳以渲染右侧导航大纲，不改写用户请求，不向开发者或任何外部服务器传输，也不由扩展持久化用户消息）。
- 三项合规承诺：**全部勾选确认**。

---

## 10. Privacy policy URL / 隐私政策 URL（Privacy 选项卡必填）

```text
https://github.com/ThisIsSophieZ/ChronoNav/blob/master/PRIVACY.md
```
（若仓库默认分支为 `main`，请对应使用 `/blob/main/PRIVACY.md`；提交商店审核前先将最新 `PRIVACY.md` 推送到 GitHub。）

---

## 11. Other fields / 其他字段

- Official URL / 官网：`https://github.com/ThisIsSophieZ/ChronoNav`
- Support / 支持：`https://github.com/ThisIsSophieZ/ChronoNav/issues`
- 联系邮箱：`hi@thebrownielab.com`
