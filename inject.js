/**
 * 页面主世界（MAIN world）：纯只读旁路解析 Gemini 对话历史接口（batchexecute / hNvQHb）
 * 下发的原生每轮时间戳 [seconds, nanos]，绝不修改任何发往 Google 的请求体、请求头或参数。
 */
(function () {
  if (window.__chronoNavInjectLoaded) return;
  window.__chronoNavInjectLoaded = true;

  const TURN_TIMES_EVT = "chrono-nav-turn-times";
  const REQUEST_TURN_TIMES_EVT = "chrono-nav-request-turn-times";
  const READY_EVT = "chrono-nav-inject-ready";
  const MAX_CACHED_TURNS = 2000;

  /** 缓存本页已捕获的 turnId -> { turnId, convId, epochMs }，支持隔离世界重放请求，消除加载竞态。 */
  const capturedTurns = new Map();

  /** 限定在 2020-01-01 ~ 2100-01-01 之间的 [seconds, nanos] Unix 时间戳二元组。 */
  function isEpochTuple(val) {
    return (
      Array.isArray(val) &&
      val.length === 2 &&
      typeof val[0] === "number" &&
      Number.isFinite(val[0]) &&
      val[0] >= 1577836800 &&
      val[0] <= 4102444800 &&
      typeof val[1] === "number" &&
      Number.isFinite(val[1]) &&
      val[1] >= 0 &&
      val[1] < 1e9
    );
  }

  function normalizeTurnId(rawId) {
    if (typeof rawId !== "string") return "";
    const trimmed = rawId.trim();
    if (!trimmed) return "";
    return trimmed.startsWith("r_") ? trimmed.slice(2) : trimmed;
  }

  function normalizeConvId(rawId) {
    if (typeof rawId !== "string") return "";
    const trimmed = rawId.trim();
    if (!trimmed) return "";
    return trimmed.startsWith("c_") ? trimmed.slice(2) : trimmed;
  }

  /**
   * 识别单轮对话结构：
   *   turn[0] = ["c_<convId>", "r_<turnId>"]
   *   turn[4] = [seconds, nanos]（若字段位置微调，回退扫描 turn[2..] 顶层元素）
   */
  function extractTurnEntry(node) {
    if (!Array.isArray(node) || node.length < 5) return null;
    const head = node[0];
    if (!Array.isArray(head) || head.length < 2) return null;
    const rawConvId = head[0];
    const rawTurnId = head[1];
    if (typeof rawConvId !== "string" || !rawConvId.startsWith("c_")) return null;
    if (typeof rawTurnId !== "string" || !rawTurnId.startsWith("r_")) return null;

    let tsTuple = isEpochTuple(node[4]) ? node[4] : null;
    if (!tsTuple) {
      for (let i = 2; i < node.length; i++) {
        if (isEpochTuple(node[i])) {
          tsTuple = node[i];
          break;
        }
      }
    }
    if (!tsTuple) return null;

    const turnId = normalizeTurnId(rawTurnId);
    if (!turnId) return null;
    const convId = normalizeConvId(rawConvId);
    const epochMs = Math.round(tsTuple[0] * 1000 + tsTuple[1] / 1e6);
    return { turnId, convId, epochMs };
  }

  /**
   * 浅层递归提取所有对话轮次时间戳；一旦命中 turn 节点即停止下钻，避免遍历长正文。
   */
  function collectTurnsFromPayload(node, out, seen, depth) {
    if (!Array.isArray(node) || depth > 6) return;
    if (seen.has(node)) return;
    seen.add(node);

    const entry = extractTurnEntry(node);
    if (entry) {
      out.push(entry);
      return;
    }
    for (let i = 0; i < node.length; i++) {
      if (Array.isArray(node[i])) {
        collectTurnsFromPayload(node[i], out, seen, depth + 1);
      }
    }
  }

  /**
   * 解析 Google batchexecute 多段响应体中的 hNvQHb 帧：
   *   )]}'
   *   5992
   *   [["wrb.fr","hNvQHb","<escaped JSON>",...]]
   */
  function parseTurnTimesFromBatchExecute(responseText) {
    if (typeof responseText !== "string" || !responseText.includes("hNvQHb")) {
      return [];
    }
    const out = [];
    const lines = responseText.split("\n");
    for (let i = 0; i < lines.length; i++) {
      const trimmed = lines[i].trim();
      if (!trimmed || trimmed[0] !== "[") continue;
      let parsedLine;
      try {
        parsedLine = JSON.parse(trimmed);
      } catch (_) {
        continue;
      }
      if (!Array.isArray(parsedLine)) continue;
      const frames =
        typeof parsedLine[0] === "string" ? [parsedLine] : parsedLine;
      for (let j = 0; j < frames.length; j++) {
        const frame = frames[j];
        if (
          !Array.isArray(frame) ||
          frame[0] !== "wrb.fr" ||
          frame[1] !== "hNvQHb" ||
          typeof frame[2] !== "string"
        ) {
          continue;
        }
        let innerPayload;
        try {
          innerPayload = JSON.parse(frame[2]);
        } catch (_) {
          continue;
        }
        collectTurnsFromPayload(innerPayload, out, new WeakSet(), 0);
      }
    }
    return out;
  }

  function recordAndEmitTurns(turns) {
    if (!Array.isArray(turns) || !turns.length) return;
    for (let i = 0; i < turns.length; i++) {
      const item = turns[i];
      if (!item || !item.turnId || !Number.isFinite(item.epochMs)) continue;
      capturedTurns.set(item.turnId, item);
      if (capturedTurns.size > MAX_CACHED_TURNS) {
        const oldestKey = capturedTurns.keys().next().value;
        capturedTurns.delete(oldestKey);
      }
    }
    try {
      window.dispatchEvent(
        new CustomEvent(TURN_TIMES_EVT, {
          detail: { turns },
        })
      );
    } catch (_) {}
  }

  function handleBatchExecuteResponse(responseText) {
    try {
      const turns = parseTurnTimesFromBatchExecute(responseText);
      if (turns.length) recordAndEmitTurns(turns);
    } catch (_) {}
  }

  function isBatchExecuteUrl(url) {
    return typeof url === "string" && url.includes("batchexecute");
  }

  /**
   * 兜底扫描首屏 SSR 内联脚本（AF_initDataCallback），防止部分路由首屏数据直出 HTML 而不走 XHR。
   */
  function extractJsonArrayAfterDataKey(scriptText) {
    const keyMatch = /\bdata\s*:\s*\[/.exec(scriptText);
    if (!keyMatch) return null;
    const start = scriptText.indexOf("[", keyMatch.index);
    if (start < 0) return null;
    let depth = 0;
    let inStr = false;
    let esc = false;
    for (let i = start; i < scriptText.length; i++) {
      const ch = scriptText[i];
      if (inStr) {
        if (esc) esc = false;
        else if (ch === "\\") esc = true;
        else if (ch === '"') inStr = false;
        continue;
      }
      if (ch === '"') {
        inStr = true;
      } else if (ch === "[") {
        depth++;
      } else if (ch === "]") {
        depth--;
        if (depth === 0) return scriptText.slice(start, i + 1);
      }
    }
    return null;
  }

  function scanSsrInitDataScripts() {
    try {
      const scripts = document.scripts || [];
      const out = [];
      for (let i = 0; i < scripts.length; i++) {
        const txt = scripts[i].textContent || "";
        if (
          !txt ||
          !txt.includes("AF_initDataCallback") ||
          !txt.includes('"c_') ||
          !txt.includes('"r_')
        ) {
          continue;
        }
        const rawArr = extractJsonArrayAfterDataKey(txt);
        if (!rawArr) continue;
        try {
          const parsed = JSON.parse(rawArr);
          collectTurnsFromPayload(parsed, out, new WeakSet(), 0);
        } catch (_) {}
      }
      if (out.length) recordAndEmitTurns(out);
    } catch (_) {}
  }

  // 响应 content.js 的按需重放请求。
  window.addEventListener(
    REQUEST_TURN_TIMES_EVT,
    () => {
      if (!capturedTurns.size) return;
      try {
        window.dispatchEvent(
          new CustomEvent(TURN_TIMES_EVT, {
            detail: { turns: Array.from(capturedTurns.values()) },
          })
        );
      } catch (_) {}
    },
    true
  );

  // 只读旁路监听 fetch：原样透传所有参数并返回原始 Promise，仅对 batchexecute 克隆读取响应体。
  const origFetch = window.fetch;
  if (typeof origFetch === "function") {
    window.fetch = function (input) {
      let url = "";
      try {
        if (typeof input === "string") url = input;
        else if (input && typeof input.url === "string") url = input.url;
        else if (input && typeof input.href === "string") url = input.href;
      } catch (_) {}
      const promise = origFetch.apply(this, arguments);
      if (isBatchExecuteUrl(url) && promise && typeof promise.then === "function") {
        promise.then(
          (res) => {
            try {
              if (res && typeof res.clone === "function") {
                res
                  .clone()
                  .text()
                  .then((text) => handleBatchExecuteResponse(text))
                  .catch(() => {});
              }
            } catch (_) {}
          },
          () => {}
        );
      }
      return promise;
    };
  }

  // 只读旁路监听 XHR：绝不改写请求体或请求头，仅在 batchexecute 完成后读取 responseText。
  const origOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url) {
    try {
      this.__chronoNavUrl =
        typeof url === "string"
          ? url
          : url && typeof url.toString === "function"
          ? url.toString()
          : "";
    } catch (_) {
      this.__chronoNavUrl = "";
    }
    return origOpen.apply(this, arguments);
  };

  const origSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function () {
    try {
      if (
        isBatchExecuteUrl(this.__chronoNavUrl) &&
        !this.__chronoNavLoadBound &&
        typeof this.addEventListener === "function"
      ) {
        this.__chronoNavLoadBound = true;
        this.addEventListener("load", function () {
          try {
            if (!this.responseType || this.responseType === "text") {
              handleBatchExecuteResponse(this.responseText);
            }
          } catch (_) {}
        });
      }
    } catch (_) {}
    return origSend.apply(this, arguments);
  };

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", scanSsrInitDataScripts, { once: true });
    } else {
      scanSsrInitDataScripts();
    }
  }

  try {
    window.dispatchEvent(new CustomEvent(READY_EVT));
  } catch (_) {}
})();
