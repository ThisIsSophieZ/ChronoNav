const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

const source = fs.readFileSync(path.join(__dirname, '..', 'content.js'), 'utf8');
const start = source.indexOf('  function getRawMessageText(el) {');
const end = source.indexOf('  function getPrimaryEditor()', start);
assert(start >= 0 && end > start);
const { getRawMessageText, stripSystemTimePrefixFromDom } = vm.runInNewContext(
  'const SYSTEM_TIME_FIND_RE = /\\[System Time:[^\\]]*\\]/i;\n' +
  source.slice(start, end) +
  '\n({ getRawMessageText, stripSystemTimePrefixFromDom })',
);

function message(lines, screenReaderText) {
  const inner = {
    innerText: screenReaderText + '\n' + lines.map(line => line.visibleText).join('\n'),
    querySelectorAll: selector => selector === 'p.query-text-line' ? lines : [],
  };
  return {
    querySelector: selector => selector === 'div.query-content' ? inner : null,
    innerText: inner.innerText,
  };
}

test('Gemini screen-reader heading does not duplicate the visible prompt', () => {
  const raw = getRawMessageText(message(
    [{ textContent: 'You said hello', visibleText: 'You said hello' }],
    'You said hello',
  ));
  assert.equal(raw, 'You said hello');
});

test('hidden System Time line remains readable after page reload', () => {
  const raw = getRawMessageText(message(
    [
      { textContent: '[System Time: 2026-10-28 12:34 +08:00]', visibleText: '' },
      { textContent: 'A new prompt', visibleText: 'A new prompt' },
    ],
    'A new prompt',
  ));
  assert.equal(raw, '[System Time: 2026-10-28 12:34 +08:00]\nA new prompt');
});

function mockEl(tagName, textContent, children = []) {
  const styles = new Map();
  const attrs = new Map();
  return {
    tagName: tagName.toUpperCase(),
    textContent,
    children,
    style: {
      setProperty(prop, val, priority) {
        styles.set(prop, { val, priority });
      },
      getPropertyValue(prop) {
        return styles.has(prop) ? styles.get(prop).val : '';
      },
    },
    setAttribute(k, v) {
      attrs.set(k, v);
    },
    getAttribute(k) {
      return attrs.get(k) || null;
    },
  };
}

test('Luminous p.query-text-line > span hides the whole <p> line, not only inner <span>', () => {
  const timeSpan = mockEl('span', '[System Time: 2026-12-28 21:40 +08:00]');
  const timeP = mockEl('p', '[System Time: 2026-12-28 21:40 +08:00]', [timeSpan]);
  const bodySpan = mockEl('span', 'Real user prompt');
  const bodyP = mockEl('p', 'Real user prompt', [bodySpan]);
  const queryText = mockEl('div', '[System Time: 2026-12-28 21:40 +08:00]\nReal user prompt', [timeP, bodyP]);

  const userEl = {
    querySelectorAll(selector) {
      const tags = selector.split(',').map((s) => s.trim().toUpperCase());
      return [queryText, timeP, timeSpan, bodyP, bodySpan].filter((el) => tags.includes(el.tagName));
    },
  };

  stripSystemTimePrefixFromDom(userEl);
  assert.equal(timeP.style.getPropertyValue('display'), 'none');
  assert.equal(timeP.getAttribute('data-chrono-sys-hidden'), '1');
  assert.equal(timeSpan.style.getPropertyValue('display'), '');
  assert.equal(bodyP.style.getPropertyValue('display'), '');
});

test('nested block wrapper skips outer blockquote and hides inner <p>', () => {
  const innerP = mockEl('p', '[System Time: 2026-12-28 21:40 +08:00]');
  const outerBq = mockEl('blockquote', '[System Time: 2026-12-28 21:40 +08:00]', [innerP]);

  const userEl = {
    querySelectorAll(selector) {
      const tags = selector.split(',').map((s) => s.trim().toUpperCase());
      return [outerBq, innerP].filter((el) => tags.includes(el.tagName));
    },
  };

  stripSystemTimePrefixFromDom(userEl);
  assert.equal(outerBq.style.getPropertyValue('display'), '');
  assert.equal(innerP.style.getPropertyValue('display'), 'none');
});

test('fallback hides innermost div when no p/li/pre/blockquote exists', () => {
  const innerDiv = mockEl('div', '[System Time: 2026-12-28 21:40 +08:00]');
  const outerDiv = mockEl('div', '[System Time: 2026-12-28 21:40 +08:00]', [innerDiv]);

  const userEl = {
    querySelectorAll(selector) {
      const tags = selector.split(',').map((s) => s.trim().toUpperCase());
      return [outerDiv, innerDiv].filter((el) => tags.includes(el.tagName));
    },
  };

  stripSystemTimePrefixFromDom(userEl);
  assert.equal(outerDiv.style.getPropertyValue('display'), '');
  assert.equal(innerDiv.style.getPropertyValue('display'), 'none');
});

test('stress test: 200 Luminous bubbles across edge cases + 20x repeated MutationObserver passes', () => {
  const cases = [
    // Seconds + negative offset
    ['[System Time: 2026-12-28 21:52:40 -05:00]', '压测1：带秒和负时区'],
    // Blank line + numbered list + linkified URL
    ['[System Time: 2026-12-28 21:53 +08:00]', '', '1. 压测2 https://example.com', '2. 第二行'],
    // 6-line collapsed bubble
    ['[System Time: 2026-12-28 21:54 +08:00]', '行1', '行2', '行3', '行4', '行5'],
    // Backticks and pseudo-brackets
    ['[System Time: 2026-12-28 21:55 +08:00]', '压测4：`[not a time]` 和代码'],
  ];

  const bubbles = [];
  for (let i = 0; i < 200; i++) {
    const lines = cases[i % cases.length];
    const pNodes = [];
    const allNodes = [];
    for (const line of lines) {
      const span = line ? mockEl('span', line) : null;
      const p = mockEl('p', line, span ? [span] : []);
      pNodes.push(p);
      allNodes.push(p);
      if (span) allNodes.push(span);
    }
    const queryText = mockEl('div', lines.join('\n'), pNodes);
    allNodes.unshift(queryText);
    const userEl = {
      querySelector(sel) {
        return sel === 'div.query-content' ? { querySelectorAll: (s) => (s === 'p.query-text-line' ? pNodes : []) } : null;
      },
      querySelectorAll(selector) {
        const tags = selector.split(',').map((s) => s.trim().toUpperCase());
        return allNodes.filter((el) => tags.includes(el.tagName));
      },
    };
    bubbles.push({ userEl, pNodes, expectedRaw: lines.join('\n') });
  }

  const startMs = Date.now();
  for (let pass = 0; pass < 20; pass++) {
    for (const { userEl } of bubbles) {
      stripSystemTimePrefixFromDom(userEl);
    }
  }
  const elapsedMs = Date.now() - startMs;

  for (const { userEl, pNodes, expectedRaw } of bubbles) {
    assert.equal(pNodes[0].style.getPropertyValue('display'), 'none');
    assert.equal(pNodes[0].getAttribute('data-chrono-sys-hidden'), '1');
    for (let j = 1; j < pNodes.length; j++) {
      assert.equal(pNodes[j].style.getPropertyValue('display'), '');
    }
    // Hidden line remains readable for TOC timestamp parsing after reload
    assert.equal(getRawMessageText(userEl), expectedRaw);
  }
  assert.ok(elapsedMs < 2000, `Expected 200x20 passes under 2000ms, got ${elapsedMs}ms`);
});
