<div align="center">
  <img src="./docs/assets/logo-rounded.png" alt="ChronoNav" width="76" height="76" />

  <h1>ChronoNav</h1>
  <p><strong>为 Gemini 长对话提供即时时间线导航，并支持按需补充本地时间上下文。</strong></p>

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

在 [Gemini 网页版](https://gemini.google.com/) 进行长线对话时，往往会遇到两个高频痛点：对话超过几十轮后，想找回先前的某条指令或报错只能反复滚屏；隔了几小时继续追问时，模型也缺乏真实的时钟参照，分不清“刚才”“半小时前”与“昨天”。

**ChronoNav** 是一款采用本地优先架构的轻量级 Chrome 扩展，目前已在 Chrome Web Store 服务 **1,000+ 用户**，从交互层与上下文层同时解决这两个问题：

| 核心模块 | 默认状态 | 功能说明 |
| --- | --- | --- |
| **交互式对话时间线** | 开箱即用 | 在页面右侧自动提取你的每一轮提问并生成彩色时间线，支持点击直达、视口滚动同步高亮与上下单步跳转。 |
| **本地时间上下文** | **默认关闭**（按需开启） | 开启后，在发往 Gemini 的提示词前注入极简本地时间与数字 UTC 偏移量，帮助模型准确理解现实时间跨度。 |

---

## 核心特性

### 1. 对话时间线与视口同步（Timeline TOC）

- **一键直达任意轮次** — 你的每条提问都会实时映射为右侧侧栏上的彩色节点，点击即可平滑滚动至对应位置。
- **阅读位置实时追踪** — 滚动主聊天区时，侧栏会自动识别当前视口所在轮次，同步高亮并将节点保持在可视区内。
- **单步快速切换** — 侧栏首尾配备极简的 **上一条 / 下一条** 按钮，方便在相邻几轮对话间快速比对，告别滚轮疲劳。
- **原生 Material 3 质感与低干扰交互** — 原生跟随 Gemini 深色 / 浅色主题与大圆角卡片风格；当鼠标移开或聚焦输入框打字时，自动收拢为右侧边缘的一列极简圆点，悬停或键盘聚焦时再平滑展开。
- **按页面智能显隐与分屏避让** — 仅在真正的对话页出现（`/app`、`/gem` 为完整模式；自带时间感知的 `/agent` 为纯导航模式，不显示时钟且不注入时间），在 Library、Images、Scheduled、Students 等非对话页自动隐藏；打开「活动记录」分屏时自动平滑左移，聊天栏过窄时自动淡出，绝不遮挡消息气泡。
- **完整无障碍支持** — 具备标准导航地标语义（`role="navigation"`）、完整可读的 `aria-label` 以及键盘焦点自动展开能力。

### 2. 按需开启的时间上下文（Time Context）

<table>
  <thead>
    <tr>
      <th width="50%">Time Context：关闭（默认）</th>
      <th width="50%">Time Context：开启（手动授权）</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><img src="./docs/assets/time-context-off.png" alt="关闭时间上下文时，Gemini 只能猜测当前时间" /></td>
      <td><img src="./docs/assets/time-context-on.png" alt="开启时间上下文后，Gemini 基于真实本地时间准确推理" /></td>
    </tr>
    <tr>
      <td>缺少时间锚点时，模型只能凭空猜测当前钟点与持续时长，容易给出脱离实际时序的建议。</td>
      <td>开启时间上下文后，Gemini 可获知准确的本地时刻与时差，对工作时长、日程与先后顺序做出合理判断。</td>
    </tr>
  </tbody>
</table>

- **知情同意优先** — 默认严格关闭。除非你通过工具栏弹窗或侧栏顶部的时钟图标主动开启，扩展绝不会修改任何提示词。
- **两档精度可选** — 支持 **分钟级**（默认：`[System Time: 2026-06-18 21:34 +08:00]`）与 **秒级**（`[System Time: 2026-06-18 21:34:12 +08:00]`，适合日志排查与精细调试）。
- **数据最小化** — 仅包含日期、时刻与数字 UTC 偏移量，**绝不包含** IANA 城市名、地理位置、账号标识或设备指纹。
- **清爽界面呈现** — 桌面网页气泡中会自动隐藏 `[System Time: ...]` 标记以保持阅读整洁，并在右侧时间线中展示精简时间标签；随时关闭开关即可立即停止注入并隐藏侧栏时间。

---

## 安装与使用

### Chrome 应用商店安装（推荐）

1. 前往 Chrome Web Store 安装 **[ChronoNav — Timeline for Gemini](https://chromewebstore.google.com/detail/phcknoabakcbekcpfghehngmpgaodabd?hl=zh-CN)**。
2. 打开或刷新 [gemini.google.com](https://gemini.google.com/)，右侧即会自动出现对话时间线。
3. *（可选）* 需要让 Gemini 感知时间时，点击侧栏顶部的时钟图标或浏览器扩展图标开启 **时间上下文**。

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

ChronoNav 遵循严格的最小权限与零遥测原则：

| 权限 / 维度 | 用途与安全边界 |
| --- | --- |
| `https://gemini.google.com/*` | 仅在 Gemini 网页版运行：在本地读取当前页面已加载的对话 DOM 生成时间线；并**仅在你开启时间上下文后**，向发往 Gemini 的请求注入本地时间戳。不在任何其他网站运行。 |
| `storage` | 仅在设备本地保存功能偏好（开关状态、时间精度、侧栏折叠状态），不做跨端上传。 |
| **零追踪、零外部服务** | 无分析统计、无追踪脚本、无广告、无远程代码加载，也不存在任何开发者自有服务器。 |
| **数据流向透明披露** | ChronoNav 不会另行发起独立网络请求。开启时间上下文后，时间戳仅随你本人发起的正常提问请求发往 Google 的 Gemini 服务（可能经由 Google 运营的后端域名），并可能按 Google 的规则保存在你的对话历史中。 |

本扩展**不申请** `tabs`、`cookies`、`history`、同步存储或全站访问权限。完整细则请参阅 [隐私政策（PRIVACY.md）](./PRIVACY.md)。

---

## 常见问题（FAQ）

<details>
<summary><strong>为什么有些对话有导航圆点，但没有显示具体时间点？</strong></summary>

<br />

Gemini 网页版 DOM 本身不提供历史消息的发送时间戳。ChronoNav 仅解析并展示开启“时间上下文”期间随消息写入的 `[System Time: ...]` 标记，**绝不为历史记录伪造时间**。因此，未开启开关时的历史对话、手机 App 发送的消息，或通过 Chrome 浏览器原生内置右键 *Ask Gemini* 侧边栏（浏览器特权隔离区不允许第三方扩展注入）发送的消息，回到网页版后仍可正常点击导航跳转，但不会显示时间标签。

</details>

<details>
<summary><strong>隐藏在气泡外的时间标记，对 Google 或其他设备也是不可见的吗？</strong></summary>

<br />

不是。隐藏 `[System Time: ...]` 只是桌面端网页的本地界面排版优化。开启功能后，该时间标记属于发给 Gemini 的真实提示词上下文的一部分，可能会出现在自动生成的对话标题中，或在未安装本扩展的设备上显示。

</details>

<details>
<summary><strong>ChronoNav 会扩大 Gemini 的上下文窗口上限吗？</strong></summary>

<br />

不会。ChronoNav 基于当前页面已渲染的消息为你提供快速视觉定位，并按需补充本地时钟参照；模型本身的上下文长度仍由 Gemini 决定。

</details>

---

## 架构与本地开发

ChronoNav 采用 **无构建依赖（Zero Build Step）** 的原生 Manifest V3 架构，无任何第三方运行时依赖：

| 路径 | 职责说明 |
| --- | --- |
| `manifest.json` | MV3 扩展清单，严格限定 `gemini.google.com` 作用域与 `storage` 权限 |
| `content.js` | 隔离世界脚本：DOM 变更监听、时间线渲染、视口滚动同步、深浅色检测与设置桥接 |
| `inject.js` | 主世界请求拦截与时间锚点注入，默认 `fail-closed`（收到开启状态前绝不改写请求） |
| `sidebar.css` | 深浅色自适应毛玻璃侧栏、闲置圆点态过渡动画与首次启用知情提示样式 |
| `popup.html` / `popup.js` / `popup.css` | 工具栏设置弹窗（时间上下文总开关与分钟/秒精度切换） |
| `_locales/` | 基于 `chrome.i18n` 的中英文界面与商店文案本地化（`en` / `zh_CN`） |
| `scripts/` | Node 回归测试套件（`scripts/test-*.cjs`）与商店纯净打包脚本（`scripts/package.ps1`） |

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
