const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

const source = fs.readFileSync(path.join(__dirname, '..', 'content.js'), 'utf8');

function createDomEnv(initialHref = 'https://gemini.google.com/app/conv-1') {
  class FakeElement {
    constructor(tagName, attrs = {}, text = '') {
      this.tagName = tagName.toUpperCase();
      this.nodeType = 1;
      this.attrs = new Map();
      this.children = [];
      this.parentElement = null;
      this.dataset = {};
      this.classList = new FakeClassList(this);
      this.style = {
        _props: new Map(),
        setProperty(k, v) { this._props.set(k, v); },
        getPropertyValue(k) { return this._props.get(k) || ''; },
      };
      this.listeners = new Map();
      this._text = text;
      this._rects = [{ top: 100, bottom: 150, height: 50, width: 500 }];
      this.scrollHeight = 100;
      this.clientHeight = 100;
      this._overflowY = 'visible';
      this.scrolledIntoView = 0;
      for (const [k, v] of Object.entries(attrs)) {
        this.setAttribute(k, v);
      }
    }
    get id() { return this.attrs.get('id') || ''; }
    set id(v) { this.setAttribute('id', v); }
    get className() { return this.attrs.get('class') || ''; }
    set className(v) { this.setAttribute('class', v); }
    get isConnected() {
      let cur = this;
      while (cur) {
        if (cur === doc.documentElement) return true;
        cur = cur.parentElement;
      }
      return false;
    }
    get childNodes() { return this.children; }
    get textContent() {
      if (this.children.length === 0) return this._text;
      return this._text + this.children.map(c => c.textContent).join('');
    }
    set textContent(v) {
      this._text = String(v == null ? '' : v);
      this.children = [];
    }
    get innerHTML() { return this._innerHTML || ''; }
    set innerHTML(html) {
      this._innerHTML = html;
      this.children = [];
      if (html.includes('chrono-nav-toc-list')) {
        const top = new FakeElement('div', { class: 'mate-nav-top' });
        const clock = new FakeElement('button', { id: 'chrono-nav-inject-toggle' });
        top.appendChild(clock);
        const up = new FakeElement('div', { class: 'mate-nav-up' });
        up.appendChild(new FakeElement('button', { id: 'chrono-nav-fab-up' }));
        const listBox = new FakeElement('div', { class: 'mate-list-container' });
        listBox.appendChild(new FakeElement('button', { id: 'chrono-nav-toc-toggle' }));
        listBox.appendChild(new FakeElement('ul', { id: 'chrono-nav-toc-list', class: 'chrono-nav-toc-list' }));
        const down = new FakeElement('div', { class: 'mate-nav-down' });
        down.appendChild(new FakeElement('button', { id: 'chrono-nav-fab-down' }));
        this.appendChild(top);
        this.appendChild(up);
        this.appendChild(listBox);
        this.appendChild(down);
      }
    }
    setAttribute(k, v) { this.attrs.set(k, String(v)); }
    getAttribute(k) { return this.attrs.has(k) ? this.attrs.get(k) : null; }
    hasAttribute(k) { return this.attrs.has(k); }
    appendChild(child) {
      child.parentElement = this;
      this.children.push(child);
      return child;
    }
    removeChild(child) {
      const idx = this.children.indexOf(child);
      if (idx >= 0) {
        this.children.splice(idx, 1);
        child.parentElement = null;
      }
      return child;
    }
    remove() {
      if (this.parentElement) this.parentElement.removeChild(this);
    }
    prepend(text) {
      this._text = String(text) + this._text;
    }
    replaceWith(text) {
      if (this.parentElement) this.parentElement._text += String(text);
      this.remove();
    }
    cloneNode(deep) {
      const copy = new FakeElement(this.tagName, Object.fromEntries(this.attrs), this._text);
      if (deep) {
        for (const c of this.children) copy.appendChild(c.cloneNode(true));
      }
      return copy;
    }
    getClientRects() { return this._rects; }
    getBoundingClientRect() { return this._rects[0] || { top: 0, bottom: 0, height: 0, width: 0 }; }
    scrollIntoView() { this.scrolledIntoView++; }
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(fn);
    }
    removeEventListener(type, fn) {
      const list = this.listeners.get(type);
      if (!list) return;
      const idx = list.indexOf(fn);
      if (idx >= 0) list.splice(idx, 1);
    }
    dispatchEvent(evt) {
      const list = this.listeners.get(evt.type) || [];
      for (const fn of list) fn(evt);
    }
    contains(other) {
      let cur = other;
      while (cur) {
        if (cur === this) return true;
        cur = cur.parentElement;
      }
      return false;
    }
    compareDocumentPosition(other) {
      const order = [];
      (function walk(n) {
        order.push(n);
        for (const c of n.children) walk(c);
      })(doc.documentElement);
      const a = order.indexOf(this);
      const b = order.indexOf(other);
      if (a < b) return 4; // DOCUMENT_POSITION_FOLLOWING
      if (a > b) return 2; // DOCUMENT_POSITION_PRECEDING
      return 0;
    }
    matches(selector) {
      return selector.split(',').some(part => matchesCompound(this, part.trim()));
    }
    closest(selector) {
      let cur = this;
      while (cur) {
        if (cur.matches(selector)) return cur;
        cur = cur.parentElement;
      }
      return null;
    }
    querySelectorAll(selector) {
      const out = [];
      const walk = (node) => {
        for (const c of node.children) {
          if (matchesDescendant(c, selector, this)) out.push(c);
          walk(c);
        }
      };
      walk(this);
      return out;
    }
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    }
  }

  class FakeClassList {
    constructor(el) { this.el = el; }
    _set() {
      return new Set((this.el.attrs.get('class') || '').split(/\s+/).filter(Boolean));
    }
    _save(s) { this.el.setAttribute('class', Array.from(s).join(' ')); }
    add(...names) { const s = this._set(); names.forEach(n => s.add(n)); this._save(s); }
    remove(...names) { const s = this._set(); names.forEach(n => s.delete(n)); this._save(s); }
    toggle(name, force) {
      const s = this._set();
      const on = force === undefined ? !s.has(name) : !!force;
      if (on) s.add(name); else s.delete(name);
      this._save(s);
    }
    contains(name) { return this._set().has(name); }
  }

  function matchesCompound(el, sel) {
    if (!sel) return false;
    let rest = sel;
    const tagMatch = rest.match(/^[a-zA-Z0-9-]+/);
    if (tagMatch) {
      if (el.tagName !== tagMatch[0].toUpperCase()) return false;
      rest = rest.slice(tagMatch[0].length);
    }
    while (rest.length) {
      if (rest[0] === '#') {
        const m = rest.match(/^#([a-zA-Z0-9_-]+)/);
        if (!m || el.id !== m[1]) return false;
        rest = rest.slice(m[0].length);
      } else if (rest[0] === '.') {
        const m = rest.match(/^\.([a-zA-Z0-9_-]+)/);
        if (!m || !el.classList.contains(m[1])) return false;
        rest = rest.slice(m[0].length);
      } else if (rest[0] === '[') {
        const m = rest.match(/^\[([a-zA-Z0-9_-]+)(?:(\*?=)"([^"]*)")?\]/);
        if (!m) return false;
        const [, attr, op, val] = m;
        const actual = el.getAttribute(attr);
        if (op === '=') {
          if (actual !== val) return false;
        } else if (op === '*=') {
          if (!actual || !actual.includes(val)) return false;
        } else {
          if (!el.hasAttribute(attr)) return false;
        }
        rest = rest.slice(m[0].length);
      } else {
        return false;
      }
    }
    return true;
  }

  function matchesDescendant(el, selector, scopeRoot) {
    return selector.split(',').some(branch => {
      const parts = branch.trim().split(/\s+/);
      if (!matchesCompound(el, parts[parts.length - 1])) return false;
      let cur = el.parentElement;
      for (let i = parts.length - 2; i >= 0; i--) {
        while (cur && cur !== scopeRoot && !matchesCompound(cur, parts[i])) {
          cur = cur.parentElement;
        }
        if (!cur || !matchesCompound(cur, parts[i])) return false;
        cur = cur.parentElement;
      }
      return true;
    });
  }

  const html = new FakeElement('html');
  const body = new FakeElement('body');
  html.appendChild(body);
  const docListeners = new Map();
  const doc = {
    readyState: 'complete',
    documentElement: html,
    head: html,
    body,
    activeElement: null,
    createElement: (tag) => new FakeElement(tag),
    getElementById: (id) => html.querySelector(`#${id}`),
    querySelector: (s) => html.querySelector(s),
    querySelectorAll: (s) => html.querySelectorAll(s),
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
    dispatchEvent(evt) {
      for (const fn of (docListeners.get(typeOf(evt)) || [])) fn(evt);
    },
  };
  function typeOf(evt) { return evt && evt.type ? evt.type : ''; }

  const observers = [];
  class FakeMutationObserver {
    constructor(cb) { this.cb = cb; observers.push(this); }
    observe(target, opts) { this.target = target; this.opts = opts; }
    disconnect() {}
  }

  const locationObj = {
    href: initialHref,
    get pathname() {
      try { return new URL(this.href).pathname; } catch (_) { return ''; }
    },
  };
  const rafQueue = [];
  const intervals = [];
  const winListeners = new Map();
  const win = {
    innerWidth: 1122,
    innerHeight: 900,
    location: locationObj,
    localStorage: { getItem: () => null, setItem: () => {} },
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, []);
      winListeners.get(type).push(fn);
    },
    dispatchEvent(evt) {
      for (const fn of (winListeners.get(evt.type) || [])) fn(evt);
    },
    matchMedia: () => ({ matches: true, addEventListener() {} }),
  };

  const storageData = {
    timeInjectionEnabled: false,
    timePrecision: 'minute',
    firstRunNoticeDismissed: true,
  };
  const storageListeners = [];
  class FakeCustomEvent {
    constructor(type, opts = {}) {
      this.type = type;
      this.detail = opts.detail;
    }
  }

  const ctx = {
    window: win,
    document: doc,
    location: locationObj,
    URL,
    HTMLElement: FakeElement,
    Element: FakeElement,
    Node: { ELEMENT_NODE: 1, TEXT_NODE: 3, DOCUMENT_POSITION_PRECEDING: 2, DOCUMENT_POSITION_FOLLOWING: 4 },
    MutationObserver: FakeMutationObserver,
    CustomEvent: FakeCustomEvent,
    getComputedStyle: (el) => ({ overflowY: el._overflowY || 'visible', backgroundColor: 'rgb(19, 19, 20)' }),
    requestAnimationFrame: (fn) => { rafQueue.push(fn); return rafQueue.length; },
    setTimeout: () => 1,
    clearTimeout: () => {},
    setInterval: (fn) => { intervals.push(fn); return intervals.length; },
    chrome: {
      runtime: { getURL: (p) => `chrome-extension://id/${p}` },
      i18n: { getMessage: (k) => k },
      storage: {
        local: {
          get: (_, cb) => cb({ ...storageData }),
          set: (patch) => {
            const changes = {};
            for (const [k, v] of Object.entries(patch)) {
              changes[k] = { oldValue: storageData[k], newValue: v };
              storageData[k] = v;
            }
            for (const fn of storageListeners) fn(changes, 'local');
          },
        },
        onChanged: {
          addListener: (fn) => { storageListeners.push(fn); },
        },
      },
    },
    console: { info() {}, warn() {}, error() {} },
  };

  vm.runInNewContext(source, ctx);

  function flushRaf() {
    let guard = 10;
    while (rafQueue.length && guard-- > 0) {
      const next = rafQueue.splice(0);
      for (const fn of next) fn();
    }
  }

  return {
    FakeElement,
    FakeCustomEvent,
    win,
    doc,
    ctx,
    locationObj,
    observers,
    intervals,
    flushRaf,
    triggerMutation(target = body) {
      for (const obs of observers) {
        if (obs.target === html || obs.target === body) {
          obs.cb([{ target }]);
        }
      }
      flushRaf();
    },
  };
}

test('Agent view (/agent) renders user-query turns, ignores assistant turns, and binds [data-chat-scrollport]', () => {
  const env = createDomEnv('https://gemini.google.com/agent');
  const { FakeElement, doc } = env;

  const main = new FakeElement('main', { class: 'chat-app' });
  // Left sidebar scrollable list inside <main> (must NOT be chosen as chat scroll target).
  const nav = new FakeElement('nav');
  const navScroller = new FakeElement('infinite-scroller');
  navScroller._overflowY = 'auto';
  navScroller.scrollHeight = 1200;
  navScroller.clientHeight = 600;
  nav.appendChild(navScroller);
  main.appendChild(nav);

  // Agent island with [data-chat-scrollport]
  const scrollport = new FakeElement('div', { 'data-chat-scrollport': '' });
  scrollport._overflowY = 'scroll';
  scrollport.scrollHeight = 3500;
  scrollport.clientHeight = 829;

  const turnList = new FakeElement('div', { role: 'log', 'data-testid': 'vega-turn-list' });
  const userTurn1 = new FakeElement('div', { 'data-test-id': 'user-query', 'data-turn-id': 'r_1' });
  const prompt1 = new FakeElement('div', { 'data-testid': 'user-prompt-content' });
  prompt1.appendChild(new FakeElement('p', {}, 'Check my morning emails'));
  userTurn1.appendChild(prompt1);

  const assistantTurn = new FakeElement('div', { 'data-test-id': 'model-response', 'data-turn-id': 'r_2' }, 'Ollama released two new models');

  const userTurn2 = new FakeElement('div', { 'data-test-id': 'user-query' }); // optimistic turn without data-turn-id
  const prompt2 = new FakeElement('div', { 'data-testid': 'user-prompt-content' });
  prompt2.appendChild(new FakeElement('p', {}, 'Summarize the LinkedIn alert'));
  userTurn2.appendChild(prompt2);

  turnList.appendChild(userTurn1);
  turnList.appendChild(assistantTurn);
  turnList.appendChild(userTurn2);
  scrollport.appendChild(turnList);
  main.appendChild(scrollport);
  doc.body.appendChild(main);

  env.triggerMutation(scrollport);

  const items = doc.querySelectorAll('#chrono-nav-toc-list li.toc-item');
  assert.equal(items.length, 2);
  assert.equal(items[0].querySelector('.chrono-nav-toc-label').textContent, 'Check my morning emails');
  assert.equal(items[1].querySelector('.chrono-nav-toc-label').textContent, 'Summarize the LinkedIn alert');
  assert.ok(!doc.getElementById('mate-sidebar').classList.contains('is-empty'));

  // Clicking an Agent timeline item scrolls to the corresponding user turn.
  items[1].querySelector('.chrono-nav-toc-btn').dispatchEvent({ type: 'click', preventDefault() {}, stopPropagation() {} });
  assert.equal(userTurn2.scrolledIntoView, 1);

  // Scroll listener must attach to [data-chat-scrollport], not the left sidebar's infinite-scroller.
  assert.ok((scrollport.listeners.get('scroll') || []).length > 0);
  assert.equal((navScroller.listeners.get('scroll') || []).length, 0);
});

test('Switching from a normal /app chat to /agent clears stale items and jumps to new Agent turns', () => {
  const env = createDomEnv('https://gemini.google.com/app/conv-1');
  const { FakeElement, doc, locationObj, intervals } = env;

  const main = new FakeElement('main', { class: 'chat-app' });
  const chatWindow = new FakeElement('chat-window');
  const oldUserQuery = new FakeElement('user-query');
  const oldContent = new FakeElement('div', { class: 'query-content' });
  oldContent.appendChild(new FakeElement('p', { class: 'query-text-line' }, 'Old conversation prompt'));
  oldUserQuery.appendChild(oldContent);
  chatWindow.appendChild(oldUserQuery);
  main.appendChild(chatWindow);
  doc.body.appendChild(main);

  env.triggerMutation(chatWindow);
  let items = doc.querySelectorAll('#chrono-nav-toc-list li.toc-item');
  assert.equal(items.length, 1);
  assert.equal(items[0].querySelector('.chrono-nav-toc-label').textContent, 'Old conversation prompt');

  // Navigate to /agent: Gemini unmounts <chat-window> and updates location.href.
  chatWindow.remove();
  locationObj.href = 'https://gemini.google.com/agent';
  intervals.forEach(fn => fn());
  env.flushRaf();

  // Stale items from /app/conv-1 must be cleared immediately even before Agent turns mount.
  items = doc.querySelectorAll('#chrono-nav-toc-list li.toc-item');
  assert.equal(items.length, 0);
  assert.ok(doc.getElementById('mate-sidebar').classList.contains('is-empty'));

  // Agent island mounts its turns.
  const scrollport = new FakeElement('div', { 'data-chat-scrollport': '' });
  const agentTurn = new FakeElement('div', { 'data-test-id': 'user-query', 'data-turn-id': 'r_99' });
  const agentPrompt = new FakeElement('div', { 'data-testid': 'user-prompt-content' });
  agentPrompt.appendChild(new FakeElement('p', {}, 'Agent follow-up question'));
  agentTurn.appendChild(agentPrompt);
  scrollport.appendChild(agentTurn);
  main.appendChild(scrollport);

  env.triggerMutation(scrollport);
  items = doc.querySelectorAll('#chrono-nav-toc-list li.toc-item');
  assert.equal(items.length, 1);
  assert.equal(items[0].querySelector('.chrono-nav-toc-label').textContent, 'Agent follow-up question');

  items[0].querySelector('.chrono-nav-toc-btn').dispatchEvent({ type: 'click', preventDefault() {}, stopPropagation() {} });
  assert.equal(agentTurn.scrolledIntoView, 1);
  assert.equal(oldUserQuery.scrolledIntoView, 0);
});

test('Malformed or throwing message node is isolated without breaking sibling timeline items', () => {
  const env = createDomEnv('https://gemini.google.com/agent');
  const { FakeElement, doc } = env;

  const scrollport = new FakeElement('div', { 'data-chat-scrollport': '' });
  const goodTurn = new FakeElement('div', { 'data-test-id': 'user-query', 'data-turn-id': 'r_1' });
  const goodPrompt = new FakeElement('div', { 'data-testid': 'user-prompt-content' });
  goodPrompt.appendChild(new FakeElement('p', {}, 'Healthy turn'));
  goodTurn.appendChild(goodPrompt);

  const badTurn = new FakeElement('div', { 'data-test-id': 'user-query', 'data-turn-id': 'r_bad' }, 'Broken turn');
  badTurn.querySelector = () => { throw new Error('Unexpected DOM shape'); };

  scrollport.appendChild(badTurn);
  scrollport.appendChild(goodTurn);
  doc.body.appendChild(scrollport);

  env.triggerMutation(scrollport);

  const items = doc.querySelectorAll('#chrono-nav-toc-list li.toc-item');
  assert.equal(items.length, 1);
  assert.equal(items[0].querySelector('.chrono-nav-toc-label').textContent, 'Healthy turn');
});

test('Route gating hides sidebar on non-chat pages, hides clock on /agent, and enables full mode on /app and /gem/<id>', () => {
  const env = createDomEnv('https://gemini.google.com/students');
  const { doc, locationObj, intervals } = env;
  const sidebar = doc.getElementById('mate-sidebar');

  // Non-chat routes: /students, /images, /mystuff, /scheduled, /gems (gallery)
  for (const route of ['/students', '/images', '/mystuff', '/scheduled', '/gems', '/videos', '/labs']) {
    locationObj.href = 'https://gemini.google.com' + route;
    intervals.forEach(fn => fn());
    env.flushRaf();
    assert.ok(sidebar.classList.contains('chrono-nav-route-hidden'), `expected hidden on ${route}`);
    assert.ok(!sidebar.classList.contains('chrono-nav-no-time'), `unexpected no-time on ${route}`);
  }

  // /agent and /u/0/agent: nav-only mode (visible sidebar, clock hidden)
  for (const route of ['/agent', '/u/0/agent']) {
    locationObj.href = 'https://gemini.google.com' + route;
    intervals.forEach(fn => fn());
    env.flushRaf();
    assert.ok(!sidebar.classList.contains('chrono-nav-route-hidden'), `expected visible on ${route}`);
    assert.ok(sidebar.classList.contains('chrono-nav-no-time'), `expected no-time on ${route}`);
  }

  // /app, /app/<id>, /gem/<id>, /u/1/gem/<id>/<chat>: full mode
  for (const route of ['/app', '/app/abc123', '/gem/my-gem', '/u/1/gem/my-gem/chat-1']) {
    locationObj.href = 'https://gemini.google.com' + route;
    intervals.forEach(fn => fn());
    env.flushRaf();
    assert.ok(!sidebar.classList.contains('chrono-nav-route-hidden'), `expected visible on ${route}`);
    assert.ok(!sidebar.classList.contains('chrono-nav-no-time'), `expected full mode on ${route}`);
  }
});

test('Agent Activity split panel shifts sidebar left via --chrono-panel-offset and restores on close', () => {
  const env = createDomEnv('https://gemini.google.com/agent');
  const { FakeElement, doc } = env;
  const sidebar = doc.getElementById('mate-sidebar');

  const transcriptCol = new FakeElement('div', { 'data-testid': 'chat-split-transcript-column' });
  transcriptCol._rects = [{ top: 0, bottom: 829, height: 829, width: 920, right: 1122 }];
  doc.body.appendChild(transcriptCol);
  env.triggerMutation(transcriptCol);
  assert.equal(sidebar.style.getPropertyValue('--chrono-panel-offset'), '0px');
  assert.ok(!sidebar.classList.contains('chrono-nav-narrow-hidden'));

  // Activity panel opens on the right (416px wide), shrinking transcriptCol to 418px (right: 706).
  // Sidebar shifts left AND fades out because the narrowed chat column lacks right-gutter room.
  transcriptCol._rects = [{ top: 0, bottom: 829, height: 829, width: 418, right: 706 }];
  env.triggerMutation(transcriptCol);
  assert.equal(sidebar.style.getPropertyValue('--chrono-panel-offset'), '416px');
  assert.ok(sidebar.classList.contains('chrono-nav-narrow-hidden'));

  // Activity panel closes, transcriptCol returns to width: 920, right: 1122.
  transcriptCol._rects = [{ top: 0, bottom: 829, height: 829, width: 920, right: 1122 }];
  env.triggerMutation(transcriptCol);
  assert.equal(sidebar.style.getPropertyValue('--chrono-panel-offset'), '0px');
  assert.ok(!sidebar.classList.contains('chrono-nav-narrow-hidden'));
});

test('Native hNvQHb turn timestamps bind via conversation-container[id], toggle with clock icon, and switch minute/second precision live', () => {
  const env = createDomEnv('https://gemini.google.com/app/5a6dd0c24905a402');
  const { FakeElement, FakeCustomEvent, win, doc, ctx } = env;
  const sidebar = doc.getElementById('mate-sidebar');
  const clockBtn = doc.getElementById('chrono-nav-inject-toggle');

  const chatWindow = new FakeElement('chat-window');
  const conv1 = new FakeElement('div', { class: 'conversation-container', id: 'fdd549fca8fdb8b3' });
  const uq1 = new FakeElement('user-query');
  const qc1 = new FakeElement('div', { class: 'query-content' });
  qc1.appendChild(new FakeElement('p', { class: 'query-text-line' }, 'Earlier turn from 2025'));
  uq1.appendChild(qc1);
  conv1.appendChild(uq1);

  const conv2 = new FakeElement('div', { class: 'conversation-container', id: 'd03dcb677602a99a' });
  const uq2 = new FakeElement('user-query');
  const qc2 = new FakeElement('div', { class: 'query-content' });
  qc2.appendChild(new FakeElement('p', { class: 'query-text-line' }, 'Today turn'));
  uq2.appendChild(qc2);
  conv2.appendChild(uq2);

  chatWindow.appendChild(conv1);
  chatWindow.appendChild(conv2);
  doc.body.appendChild(chatWindow);
  env.triggerMutation(chatWindow);

  // Clock defaults to OFF -> sidebar carries time-context-off
  assert.ok(sidebar.classList.contains('time-context-off'));

  // Build deterministic timestamps relative to local clock
  const now = new Date();
  const todayFixed = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 5, 39).getTime();
  const crossYearFixed = new Date(2025, 4, 9, 10, 20, 0).getTime();

  // hNvQHb arrives while clock icon is still OFF
  win.dispatchEvent(new FakeCustomEvent('chrono-nav-turn-times', {
    detail: {
      turns: [
        { turnId: 'r_fdd549fca8fdb8b3', convId: '5a6dd0c24905a402', epochMs: crossYearFixed },
        { turnId: 'd03dcb677602a99a', convId: '5a6dd0c24905a402', epochMs: todayFixed },
      ],
    },
  }));
  env.flushRaf();

  let items = doc.querySelectorAll('#chrono-nav-toc-list li.toc-item');
  assert.equal(items.length, 2);
  assert.equal(items[0].querySelector('.chrono-nav-toc-time').textContent, '2025-05-09');
  assert.equal(items[1].querySelector('.chrono-nav-toc-time').textContent, '14:05');
  assert.ok(!items[1].querySelector('.chrono-nav-toc-time').classList.contains('chrono-nav-toc-time--hidden'));
  // Still hidden via #mate-sidebar.time-context-off while toggle is OFF
  assert.ok(sidebar.classList.contains('time-context-off'));

  // User clicks clock icon ON -> times immediately become visible (time-context-off removed)
  clockBtn.dispatchEvent({ type: 'click', preventDefault() {}, stopPropagation() {} });
  assert.ok(!sidebar.classList.contains('time-context-off'));
  assert.ok(clockBtn.classList.contains('is-on'));

  // User switches precision to 'second' in popup -> today's item updates live to HH:mm:ss
  ctx.chrome.storage.local.set({ timePrecision: 'second' });
  env.flushRaf();
  items = doc.querySelectorAll('#chrono-nav-toc-list li.toc-item');
  assert.equal(items[0].querySelector('.chrono-nav-toc-time').textContent, '2025-05-09');
  assert.equal(items[1].querySelector('.chrono-nav-toc-time').textContent, '14:05:39');

  // User clicks clock icon OFF -> times hide again
  clockBtn.dispatchEvent({ type: 'click', preventDefault() {}, stopPropagation() {} });
  assert.ok(sidebar.classList.contains('time-context-off'));
  assert.ok(clockBtn.classList.contains('is-off'));
});

test('New-chat send on /app preserves captured send time across /app -> /app/<convId> URL handoff even when sent while clock is off', () => {
  const env = createDomEnv('https://gemini.google.com/app');
  const { FakeElement, doc, locationObj, intervals } = env;
  const sidebar = doc.getElementById('mate-sidebar');
  const clockBtn = doc.getElementById('chrono-nav-inject-toggle');

  const chatWindow = new FakeElement('chat-window');
  const richTextarea = new FakeElement('rich-textarea');
  const editor = new FakeElement('div', { contenteditable: 'true' }, 'First prompt in brand new chat');
  richTextarea.appendChild(editor);
  doc.body.appendChild(richTextarea);
  doc.body.appendChild(chatWindow);
  doc.activeElement = editor;
  env.flushRaf();

  // User hits Enter while clock is OFF
  doc.dispatchEvent({ type: 'keydown', key: 'Enter', shiftKey: false, target: editor });

  // Gemini pushes /app/<newConvId> and renders the first user-query bubble
  locationObj.href = 'https://gemini.google.com/app/newconv987';
  const conv = new FakeElement('div', { class: 'conversation-container', id: '1122334455667788' });
  const uq = new FakeElement('user-query');
  const qc = new FakeElement('div', { class: 'query-content' });
  qc.appendChild(new FakeElement('p', { class: 'query-text-line' }, 'First prompt in brand new chat'));
  uq.appendChild(qc);
  conv.appendChild(uq);
  chatWindow.appendChild(conv);

  intervals.forEach((fn) => fn());
  env.triggerMutation(chatWindow);

  const items = doc.querySelectorAll('#chrono-nav-toc-list li.toc-item');
  assert.equal(items.length, 1);
  const timeEl = items[0].querySelector('.chrono-nav-toc-time');
  assert.match(timeEl.textContent, /^\d{2}:\d{2}$/);
  assert.ok(!timeEl.classList.contains('chrono-nav-toc-time--hidden'));

  // Turning clock icon ON reveals that timestamp without needing any refresh
  clockBtn.dispatchEvent({ type: 'click', preventDefault() {}, stopPropagation() {} });
  assert.ok(!sidebar.classList.contains('time-context-off'));
});

test('Locale message catalogs parse cleanly and have identical keys across en and zh_CN', () => {
  const en = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '_locales', 'en', 'messages.json'), 'utf8'));
  const zh = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '_locales', 'zh_CN', 'messages.json'), 'utf8'));
  assert.deepEqual(Object.keys(en).sort(), Object.keys(zh).sort());
  assert.equal(zh.popupEnableLabel.message, '显示时间戳');
  assert.equal(en.popupEnableLabel.message, 'Show timestamps');
});

test('End-to-end inject.js + content.js integration against real captured Gemini SPA & reload payloads', () => {
  const injectSource = fs.readFileSync(path.join(__dirname, '..', 'inject.js'), 'utf8');
  const env = createDomEnv('https://gemini.google.com/app/7fd20f9c6b1648f1');
  const { FakeElement, win, doc, ctx, locationObj, intervals } = env;

  // Wire actual unmodified inject.js into the exact same window as content.js!
  class LiveXHR {
    constructor() {
      this._listeners = new Map();
      this.responseType = '';
      this.responseText = '';
    }
    addEventListener(type, fn) {
      if (!this._listeners.has(type)) this._listeners.set(type, []);
      this._listeners.get(type).push(fn);
    }
    open(method, url) { this.method = method; this.url = url; }
    send(body) {
      this.sentBody = body;
      if (this._mockResponseText != null) {
        this.responseText = this._mockResponseText;
        for (const fn of (this._listeners.get('load') || [])) fn.call(this);
      }
    }
  }
  win.fetch = () => Promise.resolve({});
  vm.runInNewContext(injectSource, {
    window: win,
    document: { readyState: 'complete', scripts: [], addEventListener() {} },
    XMLHttpRequest: LiveXHR,
    CustomEvent: env.FakeCustomEvent,
    URL,
    URLSearchParams,
    Promise,
    WeakSet,
    Map,
  });

  const sidebar = doc.getElementById('mate-sidebar');
  const clockBtn = doc.getElementById('chrono-nav-inject-toggle');
  const chatWindow = new FakeElement('chat-window');
  doc.body.appendChild(chatWindow);

  // Helper to mount a real Luminous <div class="conversation-container" id="..."><user-query>...
  function mountLuminousTurn(turnId, lines) {
    const conv = new FakeElement('div', { class: 'conversation-container', id: turnId });
    const uq = new FakeElement('user-query');
    const qc = new FakeElement('div', { class: 'query-content' });
    const qt = new FakeElement('div', { class: 'query-text gds-body-l' });
    for (const line of lines) {
      const p = new FakeElement('p', { class: 'query-text-line ng-star-inserted' });
      p.appendChild(new FakeElement('span', { class: 'ng-star-inserted' }, line));
      qt.appendChild(p);
    }
    qc.appendChild(qt);
    uq.appendChild(qc);
    conv.appendChild(uq);
    chatWindow.appendChild(conv);
    return { conv, uq, qt };
  }

  function fireHnvXhr(convId, turnTuples) {
    const turns = turnTuples.map(([tid, prompt, sec, nanos]) => [
      ['c_' + convId, 'r_' + tid],
      ['c_' + convId, 'r_prev', 'rc_prev'],
      [[prompt, null, null, null, [[]]], 2, null, 1],
      [[['rc_1', ['OK']]], null, null, 'rc_1'],
      [sec, nanos],
    ]);
    const frame = JSON.stringify([['wrb.fr', 'hNvQHb', JSON.stringify([turns]), null, null, null, 'generic']]);
    const xhr = new LiveXHR();
    xhr._mockResponseText = ")]}'\n\n" + frame.length + '\n' + frame + '\n';
    xhr.open('POST', `/_/BardChatUi/data/batchexecute?rpcids=hNvQHb&source-path=%2Fapp%2F${convId}`);
    xhr.send('f.req=untouched');
    assert.equal(xhr.sentBody, 'f.req=untouched');
  }

  // 1. Real Flow 1: Older Dec 25 historical conversation (c_7fd20f9c6b1648f1, r_4d6e1d354c161a48, [1798184020, 87756000])
  mountLuminousTurn('4d6e1d354c161a48', ['Historical Dec 25 prompt']);
  fireHnvXhr('7fd20f9c6b1648f1', [['4d6e1d354c161a48', 'Historical Dec 25 prompt', 1798184020, 87756000]]);
  env.triggerMutation(chatWindow);

  let items = doc.querySelectorAll('#chrono-nav-toc-list li.toc-item');
  assert.equal(items.length, 1);
  assert.equal(items[0].querySelector('.chrono-nav-toc-time').textContent, '12-25');
  assert.ok(sidebar.classList.contains('time-context-off')); // default clock OFF

  // Turn clock ON -> 12-25 visible
  clockBtn.dispatchEvent({ type: 'click', preventDefault() {}, stopPropagation() {} });
  assert.ok(!sidebar.classList.contains('time-context-off'));

  // 2. Real Flow 2: SPA switch to newly created clean conversation (today's dynamic timestamp so test never breaks after midnight)
  chatWindow.children.slice().forEach((c) => c.remove());
  locationObj.href = 'https://gemini.google.com/app/98965d046d652364';
  intervals.forEach((fn) => fn());
  const nowSec = Math.floor(Date.now() / 1000);
  mountLuminousTurn('a80b5e04e57aebe9', ['测试原生时间戳读取，请只回复“OK”']);
  fireHnvXhr('98965d046d652364', [['a80b5e04e57aebe9', '测试原生时间戳读取，请只回复“OK”', nowSec, 841345000]]);
  env.triggerMutation(chatWindow);

  items = doc.querySelectorAll('#chrono-nav-toc-list li.toc-item');
  assert.equal(items.length, 1);
  assert.equal(items[0].querySelector('.chrono-nav-toc-label').textContent, '测试原生时间戳读取，请只回复“OK”');
  const d2 = new Date(Math.round(nowSec * 1000 + 841.345));
  const expectedMin = `${String(d2.getHours()).padStart(2, '0')}:${String(d2.getMinutes()).padStart(2, '0')}`;
  const expectedSec = `${expectedMin}:${String(d2.getSeconds()).padStart(2, '0')}`;
  assert.equal(items[0].querySelector('.chrono-nav-toc-time').textContent, expectedMin);

  // Switch precision to 'second' -> 22:34:24 / 22:34:23
  ctx.chrome.storage.local.set({ timePrecision: 'second' });
  env.flushRaf();
  items = doc.querySelectorAll('#chrono-nav-toc-list li.toc-item');
  assert.equal(items[0].querySelector('.chrono-nav-toc-time').textContent, expectedSec);

  // 3. SPA switch BACK to Dec 25 chat WITHOUT re-firing hNvQHb (Angular in-memory cache!) -> still remembers 12-25!
  chatWindow.children.slice().forEach((c) => c.remove());
  locationObj.href = 'https://gemini.google.com/app/7fd20f9c6b1648f1';
  intervals.forEach((fn) => fn());
  mountLuminousTurn('4d6e1d354c161a48', ['Historical Dec 25 prompt']);
  env.triggerMutation(chatWindow);

  items = doc.querySelectorAll('#chrono-nav-toc-list li.toc-item');
  assert.equal(items.length, 1);
  assert.equal(items[0].querySelector('.chrono-nav-toc-time').textContent, '12-25');
});
