const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

const source = fs.readFileSync(path.join(__dirname, '..', 'inject.js'), 'utf8');

function buildHnvResponse(turns) {
  const inner = JSON.stringify([turns]);
  const frame = JSON.stringify([['wrb.fr', 'hNvQHb', inner, null, null, null, 'generic']]);
  return ")]}'\n\n" + frame.length + '\n' + frame + '\n25\n[["di",120]]\n';
}

function makeTurn(convId, turnId, prompt, reply, sec, nanos) {
  return [
    ['c_' + convId, 'r_' + turnId],
    ['c_' + convId, 'r_parent', 'rc_parent'],
    [[prompt, null, null, null, [[]]], 2, null, 1, '56fdd199312815e2', null, null, null, false, null, []],
    [[['rc_1', [reply]]], null, null, 'rc_1'],
    [sec, nanos],
    null, null, null, null, null, null, null, null, null, null,
    '6C59BCE5-927E-4CAF-BA5C-B4E8779F8C91',
  ];
}

function createHarness({ scripts = [], fetchResponder = null } = {}) {
  const winListeners = new Map();
  const emittedTurns = [];

  class CustomEvent {
    constructor(type, options = {}) {
      this.type = type;
      this.detail = options.detail;
    }
  }

  const window = {
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, []);
      winListeners.get(type).push(fn);
    },
    dispatchEvent(event) {
      if (event.type === 'chrono-nav-turn-times' && event.detail?.turns) {
        emittedTurns.push(...event.detail.turns);
      }
      for (const fn of winListeners.get(event.type) || []) fn(event);
    },
    fetch(input, init) {
      window.lastFetchArgs = [input, init];
      if (fetchResponder) return fetchResponder(input, init);
      return Promise.resolve({ clone: () => ({ text: () => Promise.resolve('') }) });
    },
  };

  class XHR {
    constructor() {
      this._listeners = new Map();
      this.responseType = '';
      this.responseText = '';
    }
    addEventListener(type, fn) {
      if (!this._listeners.has(type)) this._listeners.set(type, []);
      this._listeners.get(type).push(fn);
    }
    open(method, url) {
      this.method = method;
      this.url = url;
    }
    setRequestHeader(name, value) {
      this.header = [name, value];
    }
    send(body) {
      this.sentBody = body;
      if (this._mockResponseText != null) {
        this.responseText = this._mockResponseText;
        for (const fn of this._listeners.get('load') || []) fn.call(this);
      }
    }
  }

  const document = {
    readyState: 'complete',
    scripts: scripts.map((textContent) => ({ textContent })),
    addEventListener() {},
  };

  vm.runInNewContext(source, {
    window,
    document,
    XMLHttpRequest: XHR,
    CustomEvent,
    URL,
    URLSearchParams,
    Promise,
    WeakSet,
    Map,
  });

  return { window, XHR, CustomEvent, emittedTurns };
}

test('outgoing processSession and batchexecute requests remain 100% byte-identical (never injected)', async () => {
  let receivedFetchBody = null;
  const h = createHarness({
    fetchResponder: (_input, init) => {
      receivedFetchBody = init?.body;
      return Promise.resolve({
        clone: () => ({ text: () => Promise.resolve('') }),
      });
    },
  });

  h.window.dispatchEvent(new h.CustomEvent('chrono-nav-settings', { detail: { enabled: true, precision: 'second' } }));
  h.window.dispatchEvent(new h.CustomEvent('chrono-nav-prompt-sync', { detail: { text: 'Hello Gemini', sending: true } }));

  const xhr1 = new h.XHR();
  const rawProcessBody = 'count=1&ofs=7&req0___data__=RAW_PROTOBUF_BYTES';
  xhr1.open('POST', 'https://geminiweb-pa.clients6.google.com/v1/processSession');
  xhr1.setRequestHeader('content-type', 'application/x-www-form-urlencoded');
  xhr1.send(rawProcessBody);
  assert.equal(xhr1.sentBody, rawProcessBody);

  const xhr2 = new h.XHR();
  const rawBatchBody = 'f.req=%5B%5B%22Hello%20Gemini%22%5D%5D&at=CSRF_TOKEN';
  xhr2.open('POST', 'https://gemini.google.com/_/BardChatUi/data/batchexecute?rpcids=StreamGenerate');
  xhr2.setRequestHeader('content-type', 'application/x-www-form-urlencoded');
  xhr2.send(rawBatchBody);
  assert.equal(xhr2.sentBody, rawBatchBody);

  await h.window.fetch('https://gemini.google.com/_/BardChatUi/data/batchexecute', {
    method: 'POST',
    body: rawBatchBody,
  });
  assert.equal(receivedFetchBody, rawBatchBody);
});

test('parses native [seconds, nanos] turn timestamps from XHR hNvQHb batchexecute response', () => {
  const h = createHarness();
  const xhr = new h.XHR();
  xhr._mockResponseText = buildHnvResponse([
    makeTurn('5a6dd0c24905a402', 'd03dcb677602a99a', '压测4', '4', 1798466063, 957147000),
    makeTurn('5a6dd0c24905a402', 'fdd549fca8fdb8b3', '压测3', '3', 1798466050, 218961000),
  ]);
  xhr.open('POST', '/_/BardChatUi/data/batchexecute?rpcids=hNvQHb&source-path=%2Fapp%2F5a6dd0c24905a402');
  xhr.send('f.req=...');

  assert.equal(h.emittedTurns.length, 2);
  assert.deepEqual({ ...h.emittedTurns[0] }, {
    turnId: 'd03dcb677602a99a',
    convId: '5a6dd0c24905a402',
    epochMs: 1798466063957,
  });
  assert.deepEqual({ ...h.emittedTurns[1] }, {
    turnId: 'fdd549fca8fdb8b3',
    convId: '5a6dd0c24905a402',
    epochMs: 1798466050219,
  });
});

test('parses hNvQHb via fetch clone() without consuming the caller response body', async () => {
  const rawResponse = buildHnvResponse([
    makeTurn('conv99', 'be3633d36a9c0cdc', 'Prompt via fetch', 'Reply', 1798465500, 100000000),
  ]);
  let mainConsumed = false;
  const h = createHarness({
    fetchResponder: () =>
      Promise.resolve({
        text() {
          assert.equal(mainConsumed, false);
          mainConsumed = true;
          return Promise.resolve(rawResponse);
        },
        clone() {
          return {
            text: () => Promise.resolve(rawResponse),
          };
        },
      }),
  });

  const res = await h.window.fetch('https://gemini.google.com/_/BardChatUi/data/batchexecute?rpcids=hNvQHb');
  const callerText = await res.text();
  await new Promise((r) => setTimeout(r, 10));

  assert.equal(callerText, rawResponse);
  assert.equal(h.emittedTurns.length, 1);
  assert.equal(h.emittedTurns[0].turnId, 'be3633d36a9c0cdc');
  assert.equal(h.emittedTurns[0].epochMs, 1798465500100);
});

test('supports shifted timestamp index, SSR AF_initDataCallback scripts, replay event, and malformed payloads', () => {
  // Shifted timestamp index (e.g. turn[5] instead of turn[4]) inside SSR AF_initDataCallback
  const shiftedTurn = [
    ['c_ssr1', 'r_aa11bb22cc33dd44'],
    ['c_ssr1', 'r_prev', 'rc_prev'],
    [['SSR prompt', null]],
    [[['rc_ssr', ['SSR reply']]]],
    null,
    [1798465200, 500000000],
  ];
  const ssrScript = `AF_initDataCallback({key: 'ds:1', hash: '2', data:${JSON.stringify([[shiftedTurn]])}, sideChannel: {}});`;
  const h = createHarness({ scripts: [ssrScript] });

  assert.equal(h.emittedTurns.length, 1);
  assert.equal(h.emittedTurns[0].turnId, 'aa11bb22cc33dd44');
  assert.equal(h.emittedTurns[0].epochMs, 1798465200500);

  // Replay event re-emits cached turns for late content-script listeners
  h.emittedTurns.length = 0;
  h.window.dispatchEvent(new h.CustomEvent('chrono-nav-request-turn-times'));
  assert.equal(h.emittedTurns.length, 1);
  assert.equal(h.emittedTurns[0].turnId, 'aa11bb22cc33dd44');

  // Unrelated RPCs (MaZiqc), malformed JSON, and binary responseType never throw or emit
  h.emittedTurns.length = 0;
  const xhrOther = new h.XHR();
  xhrOther._mockResponseText = ')]}\'\n\n40\n[["wrb.fr","MaZiqc","[[1,2,3]]"]]\n';
  xhrOther.open('POST', '/_/BardChatUi/data/batchexecute?rpcids=MaZiqc');
  xhrOther.send('f.req=...');

  const xhrMalformed = new h.XHR();
  xhrMalformed._mockResponseText = ')]}\'\n\n[["wrb.fr","hNvQHb","{broken json"]]\n';
  xhrMalformed.open('POST', '/_/BardChatUi/data/batchexecute?rpcids=hNvQHb');
  xhrMalformed.send('f.req=...');

  const xhrBlob = new h.XHR();
  xhrBlob.responseType = 'arraybuffer';
  Object.defineProperty(xhrBlob, 'responseText', {
    get() { throw new Error('InvalidStateError: responseType is arraybuffer'); },
  });
  xhrBlob._mockResponseText = null;
  xhrBlob.open('POST', '/_/BardChatUi/data/batchexecute?rpcids=hNvQHb');
  xhrBlob.send('f.req=...');

  assert.equal(h.emittedTurns.length, 0);
});
