<div align="center">
  <img src="./docs/assets/logo-rounded.png" alt="ChronoNav" width="76" height="76" />

  <h1>ChronoNav</h1>
  <p><strong>用互动时间线浏览 Gemini 长对话，直接在时间线上显示原生时间戳。</strong></p>

  <div>
    <img src="https://img.shields.io/chrome-web-store/v/phcknoabakcbekcpfghehngmpgaodabd?style=flat-square&logo=googlechrome&logoColor=white&label=Chrome%20Web%20Store&color=4285F4" alt="Chrome Web Store" width="166" height="20" />
    <img src="https://img.shields.io/badge/Users-1%2C000%2B-34A853?style=flat-square" alt="1,000+ Users" width="90" height="20" />
    <img src="https://img.shields.io/badge/Manifest-V3-0F9D58?style=flat-square" alt="Manifest V3" width="78" height="20" />
    <img src="https://img.shields.io/badge/Privacy-Zero%20Tracking-5F6368?style=flat-square" alt="Zero Tracking" width="134" height="20" />
    <img src="https://img.shields.io/badge/License-MIT-F4B400?style=flat-square" alt="MIT License" width="78" height="20" />
  </div>

  <br />

  <div>
    <a href="./README.md">English</a> · <strong>简体中文</strong>
    &nbsp;|&nbsp;
    <a href="https://chromewebstore.google.com/detail/phcknoabakcbekcpfghehngmpgaodabd?hl=zh-CN"><strong>前往 Chrome 应用商店安装</strong></a> ·
    <a href="./PRIVACY.md">隐私政策</a> ·
    <a href="./CHANGELOG.md">更新日志</a>
  </div>

  <br />

  <img src="./docs/assets/timeline-overview.png" alt="ChronoNav 在 Gemini 右侧生成可点击的对话时间线" width="92%" />
</div>

---

## 产品概览

在 [Gemini 网页版](https://gemini.google.com/) 进行长线对话时，常会遇到两个高频痛点：对话超过几十轮后，想找回先前的某条指令或报错只能反复滚屏；同时 Gemini 网页端界面默认不展示每条消息的发送时间，回看长对话时很难看清某轮讨论发生在哪一天、几点几分。

**ChronoNav** 是一款采用纯本地架构的轻量级 Chrome 扩展，目前已在 Chrome Web Store 服务 **1,000+ 用户**，在**不修改任何提示词**的前提下同时解决这两个问题：

| 核心模块 | 默认状态 | 功能说明 |
| --- | --- | --- |
| **交互式对话时间线** | 开箱即用 | 在页面右侧自动提取你的每一轮提问并生成彩色时间线，支持点击直达、视口滚动同步高亮与上下单步跳转。 |
| **显示时间戳** | **默认关闭**（按需开启） | 开启后，在本地直接读取 Gemini 对话原生时间戳并在时间线上显示每轮本地日期与时间——**零提示词修改**，手机 App 与对话标题 100% 干净。 |

---

## 核心特性

### 1. 对话时间线与视口同步（Timeline TOC）

- **一键直达任意轮次** — 你的每条提问都会实时映射为右侧侧栏上的彩色节点，点击即可平滑滚动至对应位置。
- **阅读位置实时追踪** — 滚动主聊天区时，侧栏会自动识别当前视口所在轮次，同步高亮并将节点保持在可视区内。
- **单步快速切换** — 侧栏首尾配备极简的 **上一条 / 下一条** 按钮，方便在相邻几轮对话间快速比对，告别滚轮疲劳。
- **原生 Material 3 质感与低干扰交互** — 原生跟随 Gemini 深色 / 浅色主题与大圆角卡片风格；当鼠标移开或聚焦输入框打字时，自动收拢为右侧边缘的一列极简圆点，悬停或键盘聚焦时再平滑展开。
- **按页面智能显隐与分屏避让** — 仅在真正的对话页出现（`/app`、`/gem` 为完整模式；`/agent` 为纯导航模式），在 Library、Images、Scheduled、Students 等非对话页自动隐藏；打开「活动记录」分屏时自动平滑左移，聊天栏过窄时自动淡出，绝不遮挡消息气泡。
- **完整无障碍支持** — 具备标准导航地标语义（`role="navigation"`）、完整可读的 `aria-label` 以及键盘焦点自动展开能力。

### 2. 按需显示时间戳（不修改提示词）

- **顶部时钟一键开关（默认关闭）** — 默认保持最简导航视图；需要查看对话时间脉络时，点击侧栏顶部时钟图标（或工具栏弹窗开关）即可立即展示每轮发送时间，再次点击即可收起。
- **零提示词篡改，跨端 100% 纯净** — 直接旁路只读解析 Gemini 加载对话历史接口（`hNvQHb`）下发的原生 `[seconds, nanos]` 时间戳，**绝不修改发往 Gemini 的提示词**，手机端 Gemini App 与自动生成的对话标题不会出现任何前缀污染。
- **历史老对话与手机端消息全部可查** — 由于直接读取云端对话自带的轮次时间元数据，点亮时钟后，哪怕是以前未开启开关的老对话、换电脑发的消息或手机 App 发送的消息，也都能立刻显示真实本地日期与时刻。
- **分钟 / 秒两档精度实时切换** — 弹窗支持将当天消息时间实时切换为 **分钟级**（`HH:mm`，默认）或 **秒级**（`HH:mm:ss`）；今年更早的对话自动显示 `MM-DD`，跨年对话显示 `YYYY-MM-DD`。
- **向下兼容旧版历史对话** — 对 v1.0–v1.1.0 期间曾写入 `[System Time: ...]` 的历史消息，桌面端已适配 Gemini 新版 Luminous 气泡 DOM（`p.query-text-line > span`），继续整行干净隐藏旧前缀。

---

## 近期版本演进与 v1.1.1 架构升级原因

完整变更记录请参阅 [更新日志（CHANGELOG.md）](./CHANGELOG.md)。以下是近期几个版本的核心演进，以及 **v1.1.1 为什么从“注入提示词”全面转向“只读读取原生时间戳”**：

- **v1.1.1（2026-12-28）— 从“注入提示词”升级为“零侵入只读原生时间戳”**
  - **为什么要改成这样（更新原因）：**
    1. *Gemini 现已具备内置系统时钟感知*：实测确认当前 Gemini `/app` 在不调用搜索的情况下，系统上下文中已原生包含当前日期与分钟级时刻，单纯为了“告诉模型现在几点”而修改每条 prompt 的必要性已大幅下降。
    2. *彻底消除跨端污染与 DOM 变动隐患*：早期将 `[System Time: ...]` 写入真实 prompt 后，在没有桌面扩展隐藏逻辑的手机 Gemini App 上会直接露出明文前缀，且偶发进入自动生成的对话标题；同时 Gemini 近期升级 Luminous 气泡结构（`<p class="query-text-line"><span class="ng-star-inserted">...</span></p>`）也对旧前缀隐藏提出了更高要求。
    3. *发现并验证了官方原生轮次时间戳数据源*：抓包实测发现 Gemini 加载历史的 `batchexecute`（`hNvQHb`）响应中原生就携带了每一轮精确到纳秒的 `[seconds, nanos]` 时间戳，且 `r_<turnId>` 与页面 `div.conversation-container[id]` 精确 1:1 对应。
  - **改了什么（更新内容）：** 在**完全保留“点亮顶部时钟显示对话时间、关闭则隐藏”的熟悉交互**前提下，将 `inject.js` 全面改为纯只读解析 `hNvQHb` 原生时间戳（不再修改任何外发请求）；不仅手机端与新对话 100% 干净，连过往所有历史老对话和手机发的消息也能直接显示准确时间，同时修复了 Luminous DOM 下旧历史前缀的整行隐藏。
- **v1.1.0（2026-12-22）— 支持 Gemini Agent（`/agent`）、路由智能分级与 Material 3 圆角精修**
  - 新增对 Gemini `/agent` 视图的时间线导航支持（纯导航模式、自动跟随「活动记录」分屏左移、窄栏自动淡出防遮挡），在非对话页自动隐藏侧栏，并全面对齐 Material 3 圆角与柔和悬停阴影。
- **v1.0.1（2026-10-29）— 时间线标题去重与批量会话传输适配**
  - 修复 Gemini 无障碍读屏标题导致时间线摘要重复的问题，补充新对话首条批量请求兼容，并完善商店隐私与数据流向披露。

---

## 安装与使用

### Chrome 应用商店安装（推荐）

1. 前往 Chrome Web Store 安装 **[ChronoNav — Timeline for Gemini](https://chromewebstore.google.com/detail/phcknoabakcbekcpfghehngmpgaodabd?hl=zh-CN)**。
2. 打开或刷新 [gemini.google.com](https://gemini.google.com/)，右侧即会自动出现对话时间线。
3. *（可选）* 需要查看每轮对话的发送日期与时间时，点击侧栏顶部的时钟图标或浏览器扩展图标开启 **显示时间戳**。

<details>
<summary><strong>从源码加载（开发者模式）</strong></summary>

<br />

1. 克隆或下载本仓库源码。
2. 在 Chrome 地址栏打开 `chrome://extensions/`，开启右上角 **开发者模式**。
3. 点击 **加载已解压的扩展程序**，选择包含 `manifest.json` 的仓库根目录。
4. 刷新 `https://gemini.google.com/` 即可生效。

</details>

---

## 隐私与权限边界

ChronoNav 遵循严格的最小权限、零遥测与纯只读原则：

| 权限 / 维度 | 用途与安全边界 |
| --- | --- |
| `https://gemini.google.com/*` | 仅在 Gemini 网页版运行：在本地读取当前页面已加载的对话 DOM 与页面自身的轮次时间元数据以渲染时间线，**绝不修改任何外发提示词**，不在任何其他网站运行。 |
| `storage` | 仅在设备本地保存功能偏好（时钟开关状态、分/秒精度、侧栏折叠状态），不做跨端上传。 |
| **零追踪、零篡改、零外部服务** | 无分析统计、无追踪脚本、无广告、无远程代码加载、不改写用户请求，也不存在任何开发者自有服务器。 |

本扩展**不申请** `tabs`、`cookies`、`history`、同步存储或全站访问权限。完整细则请参阅 [隐私政策（PRIVACY.md）](./PRIVACY.md)。

---

## 常见问题（FAQ）

<details>
<summary><strong>开启时间显示后，在手机 Gemini App 里还会看到时间前缀吗？</strong></summary>

<br />

不会。自 v1.1.1 起，ChronoNav 彻底停止往发给 Gemini 的提示词中写入 `[System Time: ...]`，所有新发送的消息在手机 App、其他电脑以及自动生成的对话标题中均 100% 保持原文纯净。（对于 v1.0–v1.1.0 期间曾开启旧版注入留下的历史对话，桌面网页端会继续自动整行隐藏旧前缀。）

</details>

<details>
<summary><strong>以前没开开关的历史对话，或者在手机上发的消息，也能显示时间吗？</strong></summary>

<br />

可以。ChronoNav 现在直接读取 Gemini 加载对话历史时自带的每轮原生创建时间（`[seconds, nanos]`），因此无论是多久以前的历史对话还是手机 App 发送的消息，只要在网页端打开并点亮顶部时钟，都能直接显示准确的本地日期与时间，且绝不伪造时间。

</details>

<details>
<summary><strong>ChronoNav 会扩大 Gemini 的上下文窗口上限吗？</strong></summary>

<br />

不会。ChronoNav 基于当前页面已渲染的消息为你提供快速视觉定位并在本地格式化展示轮次时间；模型本身的上下文长度仍由 Gemini 决定。

</details>

---

## 架构与本地开发

ChronoNav 采用 **无构建依赖（Zero Build Step）** 的原生 Manifest V3 架构，无任何第三方运行时依赖：

| 路径 | 职责说明 |
| --- | --- |
| `manifest.json` | MV3 扩展清单（`document_start` 隔离世界 + 原生 `MAIN` 世界脚本），严格限定 `gemini.google.com` 作用域与 `storage` 权限 |
| `content.js` | 隔离世界脚本：DOM 变更监听、时间线渲染、`conversation-container[id]` 原生时间戳绑定、视口滚动同步、深浅色检测与旧版前缀整行隐藏 |
| `inject.js` | 主世界只读监听脚本：旁路解析 `batchexecute`（`hNvQHb`）与首屏 SSR 数据中的原生 `[seconds, nanos]` 轮次时间戳，绝不修改外发请求 |
| `sidebar.css` | Material 3 深浅色自适应毛玻璃侧栏、闲置圆点态过渡动画与首次引导提示样式 |
| `popup.html` / `popup.js` / `popup.css` | 工具栏设置弹窗（显示时间戳开关与分钟/秒显示精度切换） |
| `_locales/` | 基于 `chrome.i18n` 的中英文界面与商店文案本地化（`en` / `zh_CN`） |
| `scripts/` | Node 回归与压力测试套件（`scripts/test-*.cjs`）与商店纯净打包脚本（`scripts/package.ps1`） |

### 回归校验与打包

```powershell
# 运行语法检查与自动化回归测试
node --check content.js
node --check inject.js
node --test scripts/test-p0-label.cjs scripts/test-process-session.cjs scripts/test-agent-view.cjs

# 生成仅含运行时文件的 Chrome Web Store 上传包（输出至 dist/）
powershell -ExecutionPolicy Bypass -File .\scripts\package.ps1
```

欢迎通过 [GitHub Issues](https://github.com/ThisIsSophieZ/ChronoNav/issues) 提交反馈或功能建议；提交代码前请先阅读 [CONTRIBUTING.md](./CONTRIBUTING.md)。如需私下报告安全或隐私问题，请发送邮件至 `hi@thebrownielab.com` 或参阅 [SECURITY.md](./SECURITY.md)。

---

## 免责声明与开源许可

ChronoNav 是由独立开发者构建的第三方浏览器扩展，与 Google 或 Gemini 无任何官方关联，亦未获得其背书或赞助。

本项目基于 [MIT License](./LICENSE) 开源 © ThisIsSophieZ。
