import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import {
  apply,
  isLoopbackHostHeader,
  parseByteRange,
  pickCurrencyWallets,
  rejectIfUntrusted,
} from '../index.js';

function fakeRes() {
  const res = new EventEmitter();
  res.status = null;
  res.headers = {};
  res.chunks = [];
  res.headersSent = false;
  res.ended = false;
  let resolveDone;
  res.done = new Promise((r) => {
    resolveDone = r;
  });
  res.writeHead = (status, headers = {}) => {
    res.status = status;
    res.headers = headers;
    res.headersSent = true;
  };
  res.write = (chunk) => {
    res.chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
    return true;
  };
  res.end = (chunk) => {
    if (chunk !== undefined) res.write(chunk);
    res.ended = true;
    res.emit('finish');
    res.emit('close');
    resolveDone();
  };
  res.destroy = () => {
    res.ended = true;
    res.emit('close');
    resolveDone();
  };
  res.bodyBuffer = () => Buffer.concat(res.chunks);
  res.bodyText = () => res.bodyBuffer().toString('utf8');
  return res;
}

function createFakeHost(services = {}) {
  const routes = new Map();
  const injectListeners = [];
  const tapIndexListeners = [];
  const effectCleanups = [];
  const ctx = {
    get(name) {
      return services[name];
    },
    on(event, fn) {
      if (event === 'webserver/index-inject') injectListeners.push(fn);
      return () => {
        const idx = injectListeners.indexOf(fn);
        if (idx >= 0) injectListeners.splice(idx, 1);
      };
    },
    effect(fn) {
      const cleanup = fn();
      if (typeof cleanup === 'function') effectCleanups.push(cleanup);
    },
    inject(_deps, fn) {
      const scoped = {
        webServer: {
          register({ path, handler }) {
            routes.set(path, handler);
            return () => routes.delete(path);
          },
          tapIndex(fnTap) {
            tapIndexListeners.push(fnTap);
            return () => {
              const idx = tapIndexListeners.indexOf(fnTap);
              if (idx >= 0) tapIndexListeners.splice(idx, 1);
            };
          },
        },
        effect(cb) {
          const cleanup = cb();
          if (typeof cleanup === 'function') effectCleanups.push(cleanup);
        },
      };
      fn(scoped);
    },
  };
  return {
    ctx,
    routes,
    injectListeners,
    tapIndexListeners,
    dispose() {
      for (const fn of effectCleanups) fn();
    },
  };
}

test('isLoopbackHostHeader accepts only loopback hosts', () => {
  for (const h of ['localhost', 'localhost:8080', 'app.localhost', '127.0.0.1:3000', '127.8.9.1', '[::1]:9000']) {
    assert.equal(isLoopbackHostHeader(h), true, h);
  }
  for (const h of ['', undefined, 'example.com', '127.0.0.1.evil.com', 'localhost.evil.com', '192.168.1.2', '128.0.0.1']) {
    assert.equal(isLoopbackHostHeader(h), false, String(h));
  }
});

test('rejectIfUntrusted allows same-origin, navigation and non-browser loopback requests', () => {
  for (const site of ['same-origin', 'none', undefined]) {
    const res = fakeRes();
    const headers = { host: '127.0.0.1:1234' };
    if (site) headers['sec-fetch-site'] = site;
    assert.equal(rejectIfUntrusted({ headers }, res, null), false, String(site));
    assert.equal(res.status, null);
  }
});

test('rejectIfUntrusted refuses cross-site and same-site browser requests', () => {
  for (const site of ['cross-site', 'same-site', 'Same-Site']) {
    const res = fakeRes();
    assert.equal(rejectIfUntrusted({ headers: { host: 'localhost', 'sec-fetch-site': site } }, res, null), true, site);
    assert.equal(res.status, 403);
  }
});

test('rejectIfUntrusted refuses non-loopback hosts when the host offers no connection check', () => {
  const res = fakeRes();
  assert.equal(rejectIfUntrusted({ headers: { host: 'evil.example' } }, res, null), true);
  assert.equal(res.status, 403);
});

test('rejectIfUntrusted defers to connection.requestRejection and fails closed when it throws', () => {
  const ctxWith = (requestRejection) => ({ get: (name) => (name === 'connection' ? { requestRejection } : undefined) });
  const req = { headers: { host: 'remote.example' } };

  let res = fakeRes();
  assert.equal(rejectIfUntrusted(req, res, ctxWith(() => undefined)), false);

  res = fakeRes();
  assert.equal(rejectIfUntrusted(req, res, ctxWith(() => 401)), true);
  assert.equal(res.status, 401);

  res = fakeRes();
  assert.equal(rejectIfUntrusted(req, res, ctxWith(() => { throw new Error('boom'); })), true);
  assert.equal(res.status, 403);
});

test('parseByteRange handles explicit, open-ended and suffix ranges', () => {
  assert.deepEqual(parseByteRange('bytes=0-9', 100), { start: 0, end: 9 });
  assert.deepEqual(parseByteRange('bytes=90-', 100), { start: 90, end: 99 });
  assert.deepEqual(parseByteRange('bytes=-10', 100), { start: 90, end: 99 });
  assert.deepEqual(parseByteRange('bytes=-500', 100), { start: 0, end: 99 });
  assert.deepEqual(parseByteRange('bytes=50-5000', 100), { start: 50, end: 99 });
});

test('parseByteRange ignores unsupported syntax and flags unsatisfiable ranges', () => {
  for (const h of ['', 'bytes=-', 'items=0-1', 'bytes=0-1,5-6', 'bytes=a-b', 'bytes=-0']) {
    assert.equal(parseByteRange(h, 100), null, h);
  }
  for (const h of ['bytes=100-', 'bytes=9-2', 'bytes=' + '9'.repeat(400) + '-']) {
    assert.deepEqual(parseByteRange(h, 100), { invalid: true }, h.slice(0, 20));
  }
});

test('pickCurrencyWallets sums one currency, preferring CNY', () => {
  assert.deepEqual(pickCurrencyWallets([], undefined), {
    currency: 'CNY',
    normalBalance: 0,
    bonusBalance: 0,
    totalBalance: 0,
  });
  assert.deepEqual(
    pickCurrencyWallets(
      [{ currency: 'USD', balance: '3' }, { currency: 'CNY', balance: '12.5' }, null],
      [{ currency: 'CNY', balance: 1 }, { currency: 'CNY', balance: 'oops' }]
    ),
    { currency: 'CNY', normalBalance: 12.5, bonusBalance: 1, totalBalance: 13.5 }
  );
  assert.equal(pickCurrencyWallets([{ currency: 'USD', balance: 2 }], []).currency, 'USD');
});

test('apply mounts routes, handles boot-state, range mp4, png ETag, and cleans up on dispose', async () => {
  const host = createFakeHost();
  apply(host.ctx);

  assert.equal(host.routes.has('/p3r-skin/boot-state'), true);
  assert.equal(host.routes.has('/p3r-skin/makoto-avatar.png'), true);
  assert.equal(host.routes.has('/p3r-skin/default-bg.png'), true);
  assert.equal(host.routes.has('/p3r-skin/loop.mp4'), true);
  assert.equal(host.routes.has('/p3r-skin/wallet.json'), true);

  // Method guard on boot-state
  let res = fakeRes();
  host.routes.get('/p3r-skin/boot-state')({ method: 'DELETE', headers: { host: 'localhost' } }, res);
  assert.equal(res.status, 405);

  // GET -> POST boot-state
  res = fakeRes();
  host.routes.get('/p3r-skin/boot-state')({ method: 'GET', headers: { host: 'localhost' } }, res);
  assert.equal(res.status, 200);
  const s1 = JSON.parse(res.bodyText());
  assert.equal(typeof s1.bootId, 'string');

  res = fakeRes();
  host.routes.get('/p3r-skin/boot-state')({ method: 'POST', headers: { host: 'localhost' } }, res);
  assert.equal(res.status, 200);
  assert.equal(JSON.parse(res.bodyText()).introPlayed, true);

  // PNG GET + 304 ETag
  res = fakeRes();
  await host.routes.get('/p3r-skin/makoto-avatar.png')({ method: 'GET', headers: { host: 'localhost' } }, res);
  assert.equal(res.status, 200);
  assert.equal(Number(res.headers['Content-Length']), res.bodyBuffer().length);
  const etag = res.headers.ETag;

  res = fakeRes();
  await host.routes.get('/p3r-skin/makoto-avatar.png')(
    { method: 'GET', headers: { host: 'localhost', 'if-none-match': etag } },
    res
  );
  assert.equal(res.status, 304);

  // Default static wallpaper PNG GET + 304 ETag
  res = fakeRes();
  await host.routes.get('/p3r-skin/default-bg.png')({ method: 'GET', headers: { host: 'localhost' } }, res);
  assert.equal(res.status, 200);
  assert.equal(res.headers['Content-Type'], 'image/png');
  assert.ok(res.bodyBuffer().length > 10000);
  const bgEtag = res.headers.ETag;

  res = fakeRes();
  await host.routes.get('/p3r-skin/default-bg.png')(
    { method: 'GET', headers: { host: 'localhost', 'if-none-match': bgEtag } },
    res
  );
  assert.equal(res.status, 304);

  // MP4 206 byte range + 416 out-of-range
  res = fakeRes();
  await host.routes.get('/p3r-skin/loop.mp4')(
    { method: 'GET', headers: { host: 'localhost', range: 'bytes=0-15' } },
    res
  );
  await res.done;
  assert.equal(res.status, 206);
  assert.equal(res.bodyBuffer().length, 16);

  res = fakeRes();
  await host.routes.get('/p3r-skin/loop.mp4')(
    { method: 'GET', headers: { host: 'localhost', range: 'bytes=999999999-' } },
    res
  );
  assert.equal(res.status, 416);

  // tapIndex injects once and does not duplicate
  const injected = host.tapIndexListeners[0]('<html><body>ok</body></html>');
  assert.equal(injected.includes('__P3R_DSH_SKIN_INSTALLED__'), true);
  assert.equal(host.tapIndexListeners[0](injected), injected);

  host.dispose();
  assert.equal(host.routes.size, 0);
  assert.equal(host.injectListeners.length, 0);
  assert.equal(host.tapIndexListeners.length, 0);
});

test('wallet route caches upstream calls, throttles force refresh, and keeps null todayUsage as null', async () => {
  const prevHome = process.env.DSH_HOME;
  const tmpHome = mkdtempSync(join(tmpdir(), 'p3r-dsh-test-'));
  try {
    writeFileSync(
      join(tmpHome, '.dshw-usage.json'),
      JSON.stringify({ lastBalance: 42.5, todayUsage: null }),
      'utf8'
    );
    process.env.DSH_HOME = tmpHome;

    // 1. Fallback when deepseekAccount is absent: todayUsage: null must NOT coerce to 0
    let host = createFakeHost();
    apply(host.ctx);
    let res = fakeRes();
    await host.routes.get('/p3r-skin/wallet.json')({ method: 'GET', url: '/p3r-skin/wallet.json', headers: { host: 'localhost' } }, res);
    assert.equal(res.status, 200);
    const body1 = JSON.parse(res.bodyText());
    assert.equal(body1.ok, true);
    assert.equal(body1.source, 'dshw-usage');
    assert.equal(body1.totalBalance, 42.5);
    assert.equal(body1.todayUsage, null);

    // 2. Immediate ?force=1 hits 3s cache floor and does not re-hit upstream
    let upstreamCalls = 0;
    host.dispose();
    host = createFakeHost({
      deepseekAccount: {
        async getBalance() {
          upstreamCalls++;
          return { status: 'ready', value: [{ currency: 'CNY', balance: '99' }], bonusWallets: [] };
        },
      },
    });
    apply(host.ctx);
    res = fakeRes();
    await host.routes.get('/p3r-skin/wallet.json')(
      { method: 'GET', url: '/p3r-skin/wallet.json?force=1', headers: { host: 'localhost' } },
      res
    );
    assert.equal(res.status, 200);
    assert.equal(upstreamCalls, 0);
    host.dispose();
  } finally {
    if (prevHome === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = prevHome;
    rmSync(tmpHome, { recursive: true, force: true });
  }
});

test('skin runtime removes legacy red-on-blue clashes and wires A2+M1+G2 tokens and guards', () => {
  const src = readFileSync(new URL('../src/skin-runtime.js', import.meta.url), 'utf8');
  assert.equal(/#d80018|#d90429|rgba\(216,\s*0,\s*24/i.test(src), false, 'legacy clashing red tokens must not remain');
  assert.equal(src.includes('--p3r-cyan:#3cf2ff'), true);
  assert.equal(src.includes('--p3r-crimson-edge:#ff175a'), true);
  assert.equal(src.includes('#p3r-dsh-watermark'), true);
  assert.equal(src.includes('#p3r-dsh-moon'), true);
  assert.equal(src.includes('p3r-streaming'), true);
  assert.equal(src.includes('prefers-reduced-motion:reduce'), true);
  assert.equal(src.includes('margin:-6px -10px'), false, 'header title buttons must not inject negative margins that overlap utility buttons');
  assert.equal(src.includes('#p3r-effort-canvas'), true);
  assert.equal(src.includes('#p3r-effort-float'), true);
  assert.equal(src.includes('installEffortDragEngine'), true);
  assert.equal(src.includes('data-p3r-effort-pane'), true, 'must visually hide duplicate legacy effort list');
  assert.equal(src.includes('anchorEffortCanvas'), true, 'must use localized bounded canvas');
  assert.equal(src.includes('EFFORT_POOL_CAP'), true, 'must use pre-allocated typed particle pool');
  assert.equal(src.includes('void thumb.offsetWidth'), false, 'must not trigger forced synchronous reflow on drag');
  assert.equal(src.includes('p3r-er-dragging'), true, 'must disable glide transition only during raw drag');
  assert.equal(src.includes('emitEffortGlideArc'), true, 'must emit glide trail arc on click-to-switch');
  assert.equal(src.includes("[class*='_triggerEffort']"), true);
  assert.equal(src.includes('function scheduleEffortFrame()'), true, 'effort rAF scheduling must be centralized');
  assert.equal(
    (src.match(/requestAnimationFrame\(stepEffortParticles\)/g) || []).length,
    1,
    'stepEffortParticles must only be scheduled through scheduleEffortFrame to prevent exponential rAF duplication'
  );
});

test('effort particle loop never spawns duplicate rAF callbacks while dragging in High/Max tiers', () => {
  const src = readFileSync(new URL('../src/skin-runtime.js', import.meta.url), 'utf8');
  const startMark = 'var effortCanvas = null;';
  const endMark = 'function getBridgeEffortSnapshot()';
  const startIdx = src.indexOf(startMark);
  const endIdx = src.indexOf(endMark);
  assert.ok(startIdx > 0 && endIdx > startIdx, 'effort particle engine block must exist');
  const snippet = src.slice(startIdx, endIdx);

  let rafSeq = 0;
  const rafQueue = new Map();
  let drawOps = 0;
  const fakeCtx = {
    globalAlpha: 1,
    strokeStyle: '',
    fillStyle: '',
    lineWidth: 1,
    setTransform() {},
    clearRect() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    closePath() {},
    arc() {},
    stroke() { drawOps++; },
    fill() { drawOps++; },
  };
  const fakeCanvas = {
    id: '',
    width: 0,
    height: 0,
    style: { left: '', top: '', width: '', height: '', visibility: 'hidden' },
    setAttribute() {},
    getContext() { return fakeCtx; },
  };
  const fakeWindow = { innerWidth: 1280, innerHeight: 800, devicePixelRatio: 2 };
  const fakeDocument = {
    body: { appendChild() {} },
    createElement() { return fakeCanvas; },
  };

  const factory = new Function(
    'window',
    'document',
    'cfg',
    'requestAnimationFrame',
    'cancelAnimationFrame',
    'matchMedia',
    snippet + '\nreturn { anchorEffortCanvas, emitEffortTrail, emitEffortBurst, scheduleEffortFrame, setDrag: function(d){ activeEffortDrag = d; }, getPoolCount: function(){ return effortPoolCount; } };'
  );

  const api = factory(
    fakeWindow,
    fakeDocument,
    { enabled: true, btnFx: true, btnSfx: false },
    (cb) => {
      const id = ++rafSeq;
      rafQueue.set(id, cb);
      return id;
    },
    (id) => rafQueue.delete(id),
    () => ({ matches: false })
  );

  api.anchorEffortCanvas({ left: 900, top: 680, width: 240, height: 10 });
  let pendingX = 1135;
  api.setDrag({
    thumbX: 1135,
    thumbY: 685,
    tier: 3,
    flushPending() {
      if (pendingX === null) return;
      const x = pendingX;
      pendingX = null;
      api.emitEffortTrail(x, 685, 6, 3);
    },
  });
  api.emitEffortBurst(1135, 685, 3, false);

  let maxQueuedPerFrame = 0;
  for (let frame = 0; frame < 60; frame++) {
    pendingX = 1130 + (frame % 10);
    api.scheduleEffortFrame();
    assert.ok(rafQueue.size <= 1, `frame ${frame} queued ${rafQueue.size} duplicate rAF callbacks`);
    maxQueuedPerFrame = Math.max(maxQueuedPerFrame, rafQueue.size);
    const batch = Array.from(rafQueue.entries());
    rafQueue.clear();
    for (const [, cb] of batch) cb();
    assert.ok(rafQueue.size <= 1, `after stepping frame ${frame}, queued ${rafQueue.size} duplicate rAF callbacks`);
  }
  assert.equal(maxQueuedPerFrame, 1);
  assert.ok(drawOps > 0, 'particles should actually render during drag');

  // Release drag and drain all remaining particles cleanly
  api.setDrag(null);
  for (let frame = 0; frame < 80 && rafQueue.size > 0; frame++) {
    assert.ok(rafQueue.size <= 1, `drain frame ${frame} queued ${rafQueue.size} callbacks`);
    const batch = Array.from(rafQueue.entries());
    rafQueue.clear();
    for (const [, cb] of batch) cb();
  }
  assert.equal(rafQueue.size, 0, 'rAF loop must stop completely once drag ends and particles expire');
  assert.equal(api.getPoolCount(), 0);
  assert.equal(fakeCanvas.style.visibility, 'hidden');
});

test('client locale-bridge exposes optional __P3R_DSH_EFFORT__ over Cordis modelDirectories, projects optimistic pending effort without snapback, and rolls back on failure', async () => {
  const code = readFileSync(new URL('../client/locale-bridge.js', import.meta.url), 'utf8');
  let registeredModule = null;
  const dispatched = [];
  const fakeWindow = {
    __ModuleLoader__: {
      load(mod) {
        registeredModule = mod;
      },
    },
    dispatchEvent(ev) {
      dispatched.push(ev);
    },
  };
  const FakeCustomEvent = function (type, init) {
    this.type = type;
    this.detail = init && init.detail;
  };
  const fn = new Function('window', 'CustomEvent', code);
  fn(fakeWindow, FakeCustomEvent);
  assert.ok(registeredModule);
  const exportsObj = registeredModule.factory();
  assert.deepEqual(exportsObj.inject, ['locale']);

  let currentEffort = 'medium';
  let status = 'ready';
  let pendingSel = null;
  let shouldFailNext = false;
  const dirListeners = new Set();
  const selectCalls = [];
  const dir = {
    store: {
      getSnapshot() {
        return {
          current: { provider: 'deepseek', model: 'deepseek-r1', reasoningEffort: currentEffort },
          groups: [
            {
              id: 'deepseek',
              models: [
                {
                  id: 'deepseek-r1',
                  name: 'DeepSeek-R1',
                  reasoning: {
                    defaultEffort: 'medium',
                    efforts: [
                      { id: 'low', name: '低' },
                      { id: 'medium', name: '中' },
                      { id: 'high', name: '高' },
                      { id: 'max', name: '极高' },
                    ],
                  },
                },
              ],
            },
          ],
          status,
          pending: pendingSel,
          error: null,
        };
      },
      subscribe(cb) {
        dirListeners.add(cb);
        return () => dirListeners.delete(cb);
      },
    },
    async load() {
      return this.store.getSnapshot();
    },
    async select(sel) {
      selectCalls.push(sel);
      status = 'selecting';
      pendingSel = sel;
      for (const cb of dirListeners) cb();
      await new Promise((r) => setTimeout(r, 10));
      if (shouldFailNext) {
        shouldFailNext = false;
        status = 'ready';
        pendingSel = null;
        for (const cb of dirListeners) cb();
        return { ok: false, error: 'rpc failed' };
      }
      currentEffort = sel.reasoningEffort;
      status = 'ready';
      pendingSel = null;
      for (const cb of dirListeners) cb();
      return { ok: true, value: undefined };
    },
  };

  const cleanupFns = [];
  const fakeCtx = {
    locale: {
      getSnapshot: () => ({ active: 'zh-CN' }),
      subscribe: () => () => {},
    },
    effect(factory) {
      cleanupFns.push(factory());
    },
    inject(deps, cb) {
      if (deps.includes('modelDirectories')) {
        cb({
          uiSession: {
            adapter: {
              current: {
                getSnapshot: () => ({ key: 'sess-1' }),
                subscribe: () => () => {},
              },
            },
          },
          modelDirectories: {
            directoryFor: (id) => (id === 'sess-1' ? dir : null),
          },
          effect(factory) {
            cleanupFns.push(factory());
          },
        });
      }
    },
  };

  exportsObj.apply(fakeCtx);
  assert.ok(fakeWindow.__P3R_DSH_EFFORT__, 'effort bridge should mount when uiSession + modelDirectories exist');
  const snap = fakeWindow.__P3R_DSH_EFFORT__.getSnapshot();
  assert.equal(snap.available, true);
  assert.equal(snap.choices.length, 4);
  assert.equal(snap.activeIndex, 1);
  assert.equal(snap.effectiveEffort, 'medium');

  dispatched.length = 0;
  const pendingPromise = fakeWindow.__P3R_DSH_EFFORT__.selectEffort('max');
  // Synchronously while RPC is in-flight, snapshot must project pending 'max' (activeIndex 3) — zero snapback!
  const midSnap = fakeWindow.__P3R_DSH_EFFORT__.getSnapshot();
  assert.equal(midSnap.busy, true);
  assert.equal(midSnap.activeIndex, 3);
  assert.equal(midSnap.effectiveEffort, 'max');
  assert.equal(dispatched.some((e) => e.type === 'p3r-dsh-effort-change' && e.detail.activeIndex === 3 && e.detail.busy === true), true);

  const res = await pendingPromise;
  assert.equal(res.ok, true);
  assert.deepEqual(selectCalls[0], { provider: 'deepseek', model: 'deepseek-r1', reasoningEffort: 'max' });
  const doneSnap = fakeWindow.__P3R_DSH_EFFORT__.getSnapshot();
  assert.equal(doneSnap.busy, false);
  assert.equal(doneSnap.activeIndex, 3);

  // If an RPC fails and clears pending, snapshot rolls back cleanly to current ('max')
  shouldFailNext = true;
  const failPromise = fakeWindow.__P3R_DSH_EFFORT__.selectEffort('low');
  assert.equal(fakeWindow.__P3R_DSH_EFFORT__.getSnapshot().activeIndex, 0);
  const failRes = await failPromise;
  assert.equal(failRes.ok, false);
  assert.equal(fakeWindow.__P3R_DSH_EFFORT__.getSnapshot().activeIndex, 3);
  assert.equal(fakeWindow.__P3R_DSH_EFFORT__.getSnapshot().effectiveEffort, 'max');

  for (const c of cleanupFns) c();
  assert.equal(fakeWindow.__P3R_DSH_EFFORT__, undefined);
  assert.equal(fakeWindow.__P3R_DSH_LOCALE__, undefined);
});

test('skin runtime renames master toggle with clear subtitle and wires custom backdrop controls', () => {
  const src = readFileSync(new URL('../src/skin-runtime.js', import.meta.url), 'utf8');
  assert.equal(src.includes('启用动态视频背景'), false, 'misleading legacy master toggle label must be removed');
  assert.equal(src.includes('enabled: "启用自定义背景"'), true);
  assert.equal(src.includes('enabledSub: "关闭后恢复应用默认外观"'), true);
  assert.equal(src.includes('bgTypeImage: "静态图片"'), true);
  assert.equal(src.includes('bgTypeVideo: "动态视频"'), true);
  assert.equal(src.includes('/p3r-skin/default-bg.png'), true);
  assert.equal(src.includes('p3r-bg-submenu'), true);
  assert.equal(src.includes('p3r-btn-bg-expand'), true);
  assert.equal(src.includes('#p3r-bg-source'), true);
  assert.equal(src.includes('p3r-bg-image'), true);
  assert.equal(src.includes('.p3r-dsh-bg-img'), true);
  assert.equal(src.includes('p3r-file-bg'), true);
  assert.equal(src.includes('p3r-bg-preview-modal'), true);
  assert.equal(src.includes('p3r-btn-preview-bg'), true);
  assert.equal(src.includes('p3r-pv-viewport'), true);
  assert.equal(src.includes('--p3r-font-display'), true);
  assert.equal(src.includes('--p3r-font-ui'), true);
  assert.equal(src.includes('font-size:8.5px'), false, 'sub-10px moon sub-label must be upgraded');
  assert.equal(src.includes('p3r-sec-title'), true, 'dock switches must be visually grouped');
  assert.equal(src.includes('p3r-bg-thumb-img'), true, 'submenu must render inline live backdrop thumbnail');
  assert.equal(src.includes('p3r-chk-wallet-hud'), true, 'wallet HUD must have an independent toggle');
  assert.equal(src.includes('data-p3r-latest'), true, 'DEEPSEEK // TALK ribbon should scope to latest assistant bubble');
  assert.equal(src.includes('needsEdgeGuard'), true, 'sidebar must guard contrast at low opacity without scrim');
  assert.equal(src.includes('syncRangeFill'), true, 'range sliders must sync cyan energy fill');
  assert.equal(src.includes('p3r-pv-preset-right'), true, 'preview modal must expose sidebar-clearing framing preset');
  assert.equal(src.includes('p3r-pv-toggle-guides'), true, 'preview modal must allow toggling workspace guides');
});

test('backdrop engine validates files, switches image/video modes, persists to IndexedDB, and falls back safely', async () => {
  const src = readFileSync(new URL('../src/skin-runtime.js', import.meta.url), 'utf8');
  const startMark = 'var BACKDROP_DB_NAME = "p3r_dsh_backdrop_v1";';
  const endMark = '/* ========================================================================\n     ADAPTIVE REGION GLASSIFIER';
  const startIdx = src.indexOf(startMark);
  const endIdx = src.indexOf(endMark);
  assert.ok(startIdx > 0 && endIdx > startIdx, 'backdrop engine block must exist');
  const snippet = src.slice(startIdx, endIdx);

  function createFakeIdb({ failWrite = false, initial = {} } = {}) {
    const store = new Map(Object.entries(initial));
    const db = {
      objectStoreNames: { contains: () => true },
      createObjectStore() {},
      close() {},
      transaction(_name, mode) {
        const tx = { error: null, oncomplete: null, onerror: null, onabort: null };
        tx.objectStore = () => ({
          get(key) {
            const req = { result: undefined, onsuccess: null, onerror: null };
            queueMicrotask(() => {
              req.result = store.get(key);
              if (req.onsuccess) req.onsuccess();
            });
            return req;
          },
          put(val, key) {
            queueMicrotask(() => {
              if (failWrite && mode === 'readwrite') {
                tx.error = { name: 'QuotaExceededError' };
                if (tx.onerror) tx.onerror();
                return;
              }
              store.set(key, val);
              if (tx.oncomplete) tx.oncomplete();
            });
          },
          delete(key) {
            queueMicrotask(() => {
              store.delete(key);
              if (tx.oncomplete) tx.oncomplete();
            });
          },
        });
        return tx;
      },
    };
    return {
      store,
      api: {
        open() {
          const req = { result: db, onupgradeneeded: null, onsuccess: null, onerror: null };
          queueMicrotask(() => {
            if (req.onupgradeneeded) req.onupgradeneeded();
            if (req.onsuccess) req.onsuccess();
          });
          return req;
        },
      },
    };
  }

  function makeMediaEl() {
    const attrs = new Map();
    const classes = new Set();
    const listeners = new Map();
    return {
      style: { display: '', opacity: '', width: '', height: '', left: '', top: '', transformOrigin: '', transform: '' },
      src: '',
      naturalWidth: 1920,
      naturalHeight: 1080,
      videoWidth: 1920,
      videoHeight: 1080,
      paused: true,
      currentTime: 0,
      duration: 10,
      readyState: 4,
      error: null,
      playCount: 0,
      pauseCount: 0,
      classList: {
        add: (c) => classes.add(c),
        remove: (c) => classes.delete(c),
        toggle: (c, force) => {
          const on = force === undefined ? !classes.has(c) : Boolean(force);
          if (on) classes.add(c);
          else classes.delete(c);
          return on;
        },
        contains: (c) => classes.has(c),
      },
      getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
      setAttribute: (k, v) => attrs.set(k, String(v)),
      removeAttribute: (k) => {
        attrs.delete(k);
        if (k === 'src') this.src = '';
      },
      addEventListener: (ev, fn) => {
        if (!listeners.has(ev)) listeners.set(ev, []);
        listeners.get(ev).push(fn);
      },
      removeEventListener: () => {},
      load() {},
      play() {
        this.paused = false;
        this.playCount++;
        return Promise.resolve();
      },
      pause() {
        this.paused = true;
        this.pauseCount++;
      },
    };
  }

  function mountEngine({ cfgInit, idbOpts, decodeOk = true } = {}) {
    const cfg = {
      enabled: true,
      bgType: 'video',
      bgCustomImageName: '',
      bgCustomVideoName: '',
      ...cfgInit,
    };
    let saveCalls = 0;
    let fetchCalls = [];
    let urlSeq = 0;
    const revokedUrls = [];
    const fakeIdb = createFakeIdb(idbOpts);
    const loopEl = makeMediaEl();
    const introEl = makeMediaEl();
    const imgEl = makeMediaEl();

    const fakeURL = {
      createObjectURL(blob) {
        const tag = blob && blob._corrupt ? 'corrupt' : 'ok';
        return `blob:test/${tag}/${++urlSeq}`;
      },
      revokeObjectURL(u) {
        revokedUrls.push(u);
      },
    };

    class FakeImage {
      set src(u) {
        this._src = u;
        queueMicrotask(() => {
          const ok = decodeOk && !String(u).includes('/corrupt/');
          if (ok) {
            this.naturalWidth = 1920;
            if (this.onload) this.onload();
          } else {
            this.naturalWidth = 0;
            if (this.onerror) this.onerror();
          }
        });
      }
    }

    const fakeDocument = {
      createElement(tag) {
        if (tag !== 'video') return makeMediaEl();
        const probe = {
          muted: false,
          playsInline: false,
          preload: '',
          videoWidth: 0,
          readyState: 0,
          onloadeddata: null,
          onloadedmetadata: null,
          onerror: null,
          removeAttribute() {},
          load() {
            queueMicrotask(() => {
              const ok = decodeOk && !String(this.src || '').includes('/corrupt/');
              if (ok) {
                this.videoWidth = 1920;
                this.readyState = 4;
                if (this.onloadeddata) this.onloadeddata();
              } else if (this.onerror) {
                this.onerror();
              }
            });
          },
        };
        return probe;
      },
    };

    const fakeWindow = { innerWidth: 1280, innerHeight: 800, addEventListener() {} };
    const fakeFetch = (url) => {
      fetchCalls.push(url);
      if (url.includes('boot-state')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ bootId: 'b1', introPlayed: true, hasIntro: false }),
        });
      }
      return Promise.resolve({ ok: true, blob: () => Promise.resolve({ size: 8, type: 'video/mp4' }) });
    };

    const factory = new Function(
      'window',
      'document',
      'URL',
      'Image',
      'fetch',
      'sessionStorage',
      'indexedDB',
      'requestAnimationFrame',
      'setTimeout',
      'clearTimeout',
      'cfg',
      'saveCfg',
      'LOOP_URL',
      'INTRO_URL',
      'DEFAULT_IMG_URL',
      'BOOT_URL',
      'INTRO_START_SEC',
      'syncBackdropControlsUi',
      snippet +
        '\nreturn { validateBackdropFile, normalizeBgTransform, computeMediaLayoutStyle, syncBackdropState, prepareBackdropFilePick, commitBackdropFile, handleBackdropFilePick, clearCustomBackdrop, setStageEls: function(i, l, img){ introVid = i; loopVid = l; bgImg = img; ensureVideoListeners(); }, getState: function(){ return { videoPhase, bgStatusKey, bgStatusTone, customMedia }; } };'
    );

    const api = factory(
      fakeWindow,
      fakeDocument,
      fakeURL,
      FakeImage,
      fakeFetch,
      { getItem: () => null, setItem: () => {} },
      fakeIdb.api,
      (cb) => { cb(); return 1; },
      setTimeout,
      clearTimeout,
      cfg,
      () => { saveCalls++; },
      '/p3r-skin/loop.mp4',
      '/p3r-skin/intro.mp4',
      '/p3r-skin/default-bg.png?v=2',
      '/p3r-skin/boot-state',
      0.92,
      () => {}
    );
    api.setStageEls(introEl, loopEl, imgEl);
    return { api, cfg, fakeIdb, loopEl, introEl, imgEl, revokedUrls, fetchCalls, getSaveCalls: () => saveCalls };
  }

  // 1. Trust-boundary file validation
  const env = mountEngine();
  assert.equal(env.api.validateBackdropFile('image', { type: 'image/png', name: 'bg.png' }).ok, true);
  assert.equal(env.api.validateBackdropFile('image', { type: '', name: 'photo.JPG' }).ok, true);
  assert.equal(env.api.validateBackdropFile('image', { type: 'image/svg+xml', name: 'x.svg' }).ok, false);
  assert.equal(env.api.validateBackdropFile('image', { type: '', name: 'x.svg' }).ok, false);
  assert.equal(env.api.validateBackdropFile('image', { type: 'video/mp4', name: 'clip.mp4' }).ok, false);
  assert.equal(env.api.validateBackdropFile('video', { type: 'video/mp4', name: 'clip.mp4' }).ok, true);
  assert.equal(env.api.validateBackdropFile('video', { type: '', name: 'loop.mov' }).ok, true);
  assert.equal(env.api.validateBackdropFile('video', { type: 'image/png', name: 'pic.png' }).ok, false);

  // 2. Picking a static image switches backdrop to image, pauses video, and persists to IndexedDB
  const okImg = await env.api.handleBackdropFilePick({ type: 'image/webp', name: 'sky.webp', size: 12 }, 'image');
  assert.equal(okImg, true);
  assert.equal(env.cfg.bgType, 'image');
  assert.equal(env.cfg.bgCustomImageName, 'sky.webp');
  assert.equal(env.imgEl.style.display, 'block');
  assert.equal(env.loopEl.style.display, 'none');
  assert.equal(env.fakeIdb.store.has('image'), true);

  // 3. Corrupt / undecodable image revokes probe URL, keeps previous wallpaper intact, and reports bgErrDecode
  const prevImgSrc = env.imgEl.src;
  const badImg = await env.api.handleBackdropFilePick({ type: 'image/png', name: 'bad.png', size: 4, _corrupt: true }, 'image');
  assert.equal(badImg, false);
  assert.equal(env.api.getState().bgStatusKey, 'bgErrDecode');
  assert.equal(env.imgEl.src, prevImgSrc);
  assert.equal(env.revokedUrls.some((u) => u.includes('/corrupt/')), true);

  // 4. Picking a custom video applies p3r-custom-media and persists; clearing restores built-in loop and revokes URL
  const okVid = await env.api.handleBackdropFilePick({ type: 'video/mp4', name: 'ocean.mp4', size: 32 }, 'video');
  assert.equal(okVid, true);
  assert.equal(env.cfg.bgType, 'video');
  assert.equal(env.cfg.bgCustomVideoName, 'ocean.mp4');
  assert.equal(env.loopEl.classList.contains('p3r-custom-media'), true);
  assert.equal(env.imgEl.style.display, 'none');
  const customVidUrl = env.loopEl.src;
  assert.equal(env.fakeIdb.store.has('video'), true);

  env.api.clearCustomBackdrop('video');
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(env.cfg.bgCustomVideoName, '');
  assert.equal(env.loopEl.classList.contains('p3r-custom-media'), false);
  assert.equal(env.revokedUrls.includes(customVidUrl), true);
  assert.equal(env.fakeIdb.store.has('video'), false);
  assert.equal(env.fetchCalls.some((u) => u.includes('loop.mp4')), true);

  // 5. IndexedDB quota failure still applies image for current session and warns user
  const quotaEnv = mountEngine({ idbOpts: { failWrite: true } });
  const okQuota = await quotaEnv.api.handleBackdropFilePick({ type: 'image/png', name: 'big.png', size: 99 }, 'image');
  assert.equal(okQuota, true);
  assert.equal(quotaEnv.imgEl.style.display, 'block');
  assert.equal(quotaEnv.api.getState().bgStatusKey, 'bgWarnSessionOnly');
  assert.equal(quotaEnv.api.getState().bgStatusTone, 'warn');

  // 6. Reload hydration in image mode skips built-in video fetches and displays saved IndexedDB wallpaper
  const hydrateEnv = mountEngine({
    cfgInit: { enabled: true, bgType: 'image', bgCustomImageName: 'saved.png' },
    idbOpts: { initial: { image: { blob: { size: 10 }, name: 'saved.png' } } },
  });
  hydrateEnv.api.syncBackdropState();
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(hydrateEnv.imgEl.style.display, 'block');
  assert.equal(hydrateEnv.fetchCalls.length, 0, 'image mode must not download built-in videos');

  // 7. Missing IndexedDB entry self-heals stale filename and falls back cleanly to built-in default static wallpaper
  const staleEnv = mountEngine({
    cfgInit: { enabled: true, bgType: 'image', bgCustomImageName: 'gone.png' },
  });
  staleEnv.api.syncBackdropState();
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(staleEnv.cfg.bgCustomImageName, '');
  assert.equal(staleEnv.imgEl.style.display, 'block');
  assert.equal(staleEnv.imgEl.src, '/p3r-skin/default-bg.png?v=2');
  assert.equal(staleEnv.imgEl.classList.contains('p3r-custom-media'), false);

  // 8. Preview framing layout math: built-in left-center anchor, portrait cover height, custom pan & zoom clamp
  const builtInLayout = env.api.computeMediaLayoutStyle(1920, 1080, 800, 600, { x: 0, y: 0, scale: 1 }, true);
  assert.equal(builtInLayout.transformOrigin, '0% 50%');
  assert.equal(builtInLayout.left, '0.000%');
  assert.ok(builtInLayout.coverW > 130 && builtInLayout.coverH === 100);

  const portraitLayout = env.api.computeMediaLayoutStyle(1080, 1920, 1600, 900, { x: 12, y: -25, scale: 1.5 }, false);
  assert.equal(portraitLayout.transformOrigin, '50% 50%');
  assert.equal(portraitLayout.left, '62.000%');
  assert.equal(portraitLayout.top, '25.000%');
  assert.equal(portraitLayout.coverW, 100);
  assert.ok(portraitLayout.coverH > 300, 'portrait image must preserve full vertical extent for panning');
  assert.equal(portraitLayout.transform, 'translate3d(-50%, -50%, 0) scale(1.500)');

  const clamped = env.api.normalizeBgTransform({ x: 999, y: -999, scale: 9 });
  assert.deepEqual(clamped, { x: 150, y: -150, scale: 3 });

  // 9. Preview pick -> commit persists custom transform, and clearing restores default static image + default transform
  const previewEnv = mountEngine({ cfgInit: { enabled: true, bgType: 'image' } });
  const prepared = await previewEnv.api.prepareBackdropFilePick({ type: 'image/png', name: 'framed.png', size: 20 }, 'image');
  assert.equal(prepared.ok, true);
  await previewEnv.api.commitBackdropFile(prepared.kind, prepared.file, prepared.url, { x: 18, y: -10, scale: 1.35 }, prepared.pickGen);
  assert.deepEqual(previewEnv.cfg.bgTransform.image, { x: 18, y: -10, scale: 1.35 });
  assert.equal(previewEnv.imgEl.style.left, '68.000%');
  assert.equal(previewEnv.imgEl.style.top, '40.000%');

  previewEnv.api.clearCustomBackdrop('image');
  assert.equal(previewEnv.cfg.bgCustomImageName, '');
  assert.deepEqual(previewEnv.cfg.bgTransform.image, { x: 0, y: 0, scale: 1 });
  assert.equal(previewEnv.imgEl.src, '/p3r-skin/default-bg.png?v=2');

  // 10. Disabling master switch pauses active video and never fetches when started disabled
  const disabledEnv = mountEngine({ cfgInit: { enabled: false, bgType: 'video' } });
  disabledEnv.api.syncBackdropState();
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(disabledEnv.fetchCalls.length, 0, 'disabled master switch must not fetch backdrop videos');
  env.cfg.enabled = false;
  env.api.syncBackdropState();
  assert.equal(env.loopEl.paused, true);
});

test('syncModalOpenState clears p3r-modal-open when dialogs close, hide, fade out, or unmount', () => {
  const src = readFileSync(new URL('../src/skin-runtime.js', import.meta.url), 'utf8');
  assert.equal(src.includes('m.removedNodes'), true, 'MutationObserver must track removedNodes so closing dialogs clear p3r-modal-open');
  assert.equal(src.includes('"data-state"'), true, 'MutationObserver must observe dialog closed state attributes');

  const startMark = 'var modalRecheckTimer = 0;';
  const endMark = 'function clearGlassMarkers()';
  const startIdx = src.indexOf(startMark);
  const endIdx = src.indexOf(endMark);
  assert.ok(startIdx > 0 && endIdx > startIdx);
  const snippet = src.slice(startIdx, endIdx);

  const classes = new Set();
  let activeDialogs = [];
  const fakeDoc = {
    documentElement: {
      classList: {
        add(c) { classes.add(c); },
        remove(c) { classes.delete(c); },
        toggle(c, on) { if (on) classes.add(c); else classes.delete(c); },
        contains(c) { return classes.has(c); },
      },
    },
    querySelectorAll() { return activeDialogs; },
  };
  const makeDialog = (opts = {}) => ({
    inert: Boolean(opts.inert),
    _attrs: opts.attrs || {},
    _closestHidden: Boolean(opts.closestHidden),
    _style: Object.assign({ display: 'block', visibility: 'visible', opacity: '1' }, opts.style || {}),
    _rect: opts.rect || { width: 520, height: 400 },
    hasAttribute(k) { return Object.prototype.hasOwnProperty.call(this._attrs, k); },
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(this._attrs, k) ? this._attrs[k] : null; },
    closest() { return this._closestHidden ? {} : null; },
    getBoundingClientRect() { return this._rect; },
  });

  const cfg = { enabled: true };
  const fn = new Function(
    'document',
    'cfg',
    'getComputedStyle',
    'setTimeout',
    'clearTimeout',
    snippet + '\nreturn { syncModalOpenState };'
  );
  const { syncModalOpenState } = fn(fakeDoc, cfg, (el) => el._style, setTimeout, clearTimeout);

  // Visible account settings dialog -> marks p3r-modal-open
  activeDialogs = [makeDialog()];
  syncModalOpenState();
  assert.equal(classes.has('p3r-modal-open'), true);

  // Unmounted dialog (removedNodes) -> clears p3r-modal-open
  activeDialogs = [];
  syncModalOpenState();
  assert.equal(classes.has('p3r-modal-open'), false);

  // Closed dialog left mounted via data-state="closed", inert, hidden ancestor, opacity:0, or 0x0 rect -> stays false
  activeDialogs = [
    makeDialog({ attrs: { 'data-state': 'closed' } }),
    makeDialog({ inert: true }),
    makeDialog({ closestHidden: true }),
    makeDialog({ style: { opacity: '0' } }),
    makeDialog({ rect: { width: 0, height: 0 } }),
  ];
  syncModalOpenState();
  assert.equal(classes.has('p3r-modal-open'), false);
});

test('header text-shadow rules do not leak into arbitrary nested panels, popovers, or subpages', () => {
  const src = readFileSync(new URL('../src/skin-runtime.js', import.meta.url), 'utf8');
  assert.equal(
    src.includes("header [class*='_titleRow'] :is(span,a,div,h1,h2,h3)"),
    false,
    'must not apply header text-shadow to arbitrary descendant divs/spans under _titleRow'
  );
  assert.equal(
    src.includes("html.p3r-skin-on [class*='_root'] [class*='_crumb'],"),
    false,
    'must not match bare _crumb outside header[_header] under any _root component'
  );
  assert.equal(
    src.includes("header[class*='_header'] [class*='_titleRow']>:is(span,a,h1,h2,h3)"),
    true,
    'should restrict _titleRow text styling to direct title elements inside header[_header]'
  );
  assert.equal(
    src.includes("[class*='_pageBody'],[class*='_pageScroll'],[data-dockkit-host='dock']):not(#p3r-dsh-card):not(#p3r-bg-preview-dialog){text-shadow:none}"),
    true,
    'should reset inherited text-shadow on dialogs, popovers, subpages, and dock hosts'
  );
});

test('skin runtime guards against font ghosting, 3D backface bleed, sub-10px board text, and restores watermark/independent toggles', () => {
  const src = readFileSync(new URL('../src/skin-runtime.js', import.meta.url), 'utf8');
  // 1. No sub-10px illegible font sizes on hanging board
  assert.equal(/font-size:(?:[0-9]\.[0-9]|[0-9])px\b/.test(src), false, 'all UI font sizes must be >= 10px');
  // 2. Preserves intentional P3R A/B/C sidebar triangle optical color-split effect (SVG white+pink polygon + mix-blend-mode:screen)
  assert.equal(src.includes('mix-blend-mode:screen'), true, 'sidebar rows must preserve intentional P3R optical red-black triangle split');
  assert.equal(src.includes("data-p3r-tri='a'"), true);
  assert.equal(src.includes("data-p3r-tri='c'"), true);
  // 3. 3D board separates front/back in Z space, drops perspective-flattening filter, and culls backfaces at 90deg
  assert.equal(src.includes('translateZ(1.5px)'), true, '3D board faces must be separated in Z space');
  assert.equal(src.includes('var showFront = Math.cos(rad) >= 0;'), true, '3D board must cull hidden face visibility at 90deg');
  assert.equal(/\.p3r-board-scene\{[^}]*filter:drop-shadow/.test(src), false, 'perspective container must not carry filter:drop-shadow');
  // 4. Hover/active English tags clear dark text-shadow and keep font-style:normal to prevent double slant
  assert.equal(src.includes('text-shadow:none!important;font-style:normal!important'), true);
  assert.equal(src.includes(":has(>.p3r-brand-wordmark){font-size:0!important"), true, 'brand lockup must hide raw text nodes inside _brandName');
  // 5. Watermark and independent HUD switches are wired
  assert.equal(src.includes('p3r-chk-moon-hud'), true);
  assert.equal(src.includes('p3r-chk-wallet-hud'), true);
  assert.equal(src.includes('p3r-chk-watermark'), true);
  assert.equal(src.includes('<div class="p3r-wm-word">RELOAD</div>'), true);
  // 6. Inline effort menu tracks choice signature & listener cleanup
  assert.equal(src.includes('data-p3r-effort-sig'), true);
  assert.equal(src.includes('inlineEffortCleanups'), true);
});

test('index.js prevents duplicate 337KB injection when both tapIndex and webserver/index-inject run', () => {
  const host = createFakeHost();
  apply(host.ctx);

  // Case A: tapIndex runs first in the same tick, then webserver/index-inject fires
  const tappedHtml = host.tapIndexListeners[0]('<html><body>hello</body></html>');
  assert.equal(tappedHtml.includes('__P3R_DSH_SKIN_INSTALLED__'), true);
  const table1 = [];
  host.injectListeners[0](table1);
  assert.equal(table1.length, 0, 'index-inject must skip in the same tick after tapIndex already injected');

  // Case B: Once index-inject is known active, subsequent requests inject via index-inject and tapIndex skips
  return new Promise((resolve) => queueMicrotask(resolve)).then(() => {
    const table2 = [];
    host.injectListeners[0](table2);
    assert.equal(table2.length, 1);
    const html2 = '<html><body>second</body></html>';
    assert.equal(host.tapIndexListeners[0](html2), html2, 'tapIndex must skip once webserver/index-inject handles injection');
    host.dispose();
  });
});

test('locale-bridge mounts effort bridge even without locale service and refreshes default label on locale switch', () => {
  const code = readFileSync(new URL('../client/locale-bridge.js', import.meta.url), 'utf8');
  let registeredModule = null;
  const dispatched = [];
  const fakeWindow = {
    __ModuleLoader__: { load(mod) { registeredModule = mod; } },
    dispatchEvent(ev) { dispatched.push(ev); },
  };
  const FakeCustomEvent = function (type, init) {
    this.type = type;
    this.detail = init && init.detail;
  };
  new Function('window', 'CustomEvent', code)(fakeWindow, FakeCustomEvent);
  const exportsObj = registeredModule.factory();

  const dir = {
    store: {
      getSnapshot: () => ({
        current: { provider: 'deepseek', model: 'm1' },
        groups: [{ id: 'deepseek', models: [{ id: 'm1', reasoning: { efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }] } }] }],
        status: 'ready',
      }),
      subscribe: () => () => {},
    },
  };

  // 1. Missing ctx.locale still mounts __P3R_DSH_EFFORT__
  const cleanups1 = [];
  exportsObj.apply({
    inject(_deps, cb) {
      cb({
        uiSession: { adapter: { current: { getSnapshot: () => ({ key: 's1' }), subscribe: () => () => {} } } },
        modelDirectories: { directoryFor: () => dir },
        effect(fn) { cleanups1.push(fn()); },
      });
    },
  });
  assert.ok(fakeWindow.__P3R_DSH_EFFORT__, 'effort bridge must mount even when ctx.locale is absent');
  assert.equal(fakeWindow.__P3R_DSH_EFFORT__.getSnapshot().choices[0].label, 'Default');
  for (const c of cleanups1) c();

  // 2. Switching locale re-emits effort snapshot with updated translated default label
  let activeLoc = 'en';
  let locSub = null;
  const cleanups2 = [];
  exportsObj.apply({
    locale: {
      getSnapshot: () => ({ active: activeLoc }),
      subscribe(cb) { locSub = cb; return () => {}; },
      translate: (_ns, key) => (key === 'effort.providerDefault' ? (activeLoc === 'zh' ? '默认' : 'Default') : key),
    },
    effect(fn) { cleanups2.push(fn()); },
    inject(_deps, cb) {
      cb({
        uiSession: { adapter: { current: { getSnapshot: () => ({ key: 's1' }), subscribe: () => () => {} } } },
        modelDirectories: { directoryFor: () => dir },
        effect(fn) { cleanups2.push(fn()); },
      });
    },
  });
  assert.equal(fakeWindow.__P3R_DSH_EFFORT__.getSnapshot().choices[0].label, 'Default');
  dispatched.length = 0;
  activeLoc = 'zh';
  locSub();
  const effortEvt = dispatched.find((e) => e.type === 'p3r-dsh-effort-change');
  assert.ok(effortEvt, 'locale switch must re-emit p3r-dsh-effort-change');
  assert.equal(effortEvt.detail.choices[0].label, '默认');
  for (const c of cleanups2) c();
});

test('rejectIfUntrusted accepts live DSH 0.3 admitted peer on non-loopback host, rejects aborted peer and cross-site', () => {
  const livePeer = { principal: { kind: 'owner' }, signal: { aborted: false } };
  const abortedPeer = { principal: { kind: 'owner' }, signal: { aborted: true } };

  let res = fakeRes();
  assert.equal(rejectIfUntrusted({ headers: { host: 'dsh.internal' } }, res, null, livePeer), false);
  assert.equal(res.status, null);

  res = fakeRes();
  assert.equal(rejectIfUntrusted({ headers: { host: 'dsh.internal' } }, res, null, abortedPeer), true);
  assert.equal(res.status, 403);

  for (const site of ['cross-site', 'same-site']) {
    res = fakeRes();
    assert.equal(
      rejectIfUntrusted({ headers: { host: 'dsh.internal', 'sec-fetch-site': site } }, res, null, livePeer),
      true,
      site
    );
    assert.equal(res.status, 403);
  }
});

test('client locale-bridge filters hidden off effort for DeepSeek providers and prefers locale.bind(model)', () => {
  const code = readFileSync(new URL('../client/locale-bridge.js', import.meta.url), 'utf8');
  let registeredModule = null;
  const fakeWindow = {
    __ModuleLoader__: { load(mod) { registeredModule = mod; } },
    dispatchEvent() {},
  };
  const FakeCustomEvent = function (type, init) {
    this.type = type;
    this.detail = init && init.detail;
  };
  new Function('window', 'CustomEvent', code)(fakeWindow, FakeCustomEvent);
  const exportsObj = registeredModule.factory();

  function runCase({ provider, defaultEffort, useBind }) {
    const dir = {
      store: {
        getSnapshot: () => ({
          current: { provider, model: 'm1', reasoningEffort: defaultEffort },
          groups: [
            {
              id: provider,
              models: [
                {
                  id: 'm1',
                  reasoning: {
                    defaultEffort,
                    efforts: [
                      { id: 'off', name: 'Off' },
                      { id: 'low', name: 'Low' },
                      { id: 'high', name: 'High' },
                    ],
                  },
                },
              ],
            },
          ],
          status: 'ready',
        }),
        subscribe: () => () => {},
      },
    };
    const cleanups = [];
    let boundNs = null;
    const locale = useBind
      ? {
          getSnapshot: () => ({ active: 'zh' }),
          subscribe: () => () => {},
          bind(ns) {
            boundNs = ns;
            return (key) => (ns === 'model' && key === 'effort.providerDefault' ? '默认(bind)' : key);
          },
          translate() {
            throw new Error('translate should not be called when bind is available');
          },
        }
      : {
          getSnapshot: () => ({ active: 'zh' }),
          subscribe: () => () => {},
        };
    exportsObj.apply({
      locale,
      effect(fn) { cleanups.push(fn()); },
      inject(_deps, cb) {
        cb({
          uiSession: { adapter: { current: { getSnapshot: () => ({ key: 's1' }), subscribe: () => () => {} } } },
          modelDirectories: { directoryFor: () => dir },
          effect(fn) { cleanups.push(fn()); },
        });
      },
    });
    const snap = fakeWindow.__P3R_DSH_EFFORT__.getSnapshot();
    for (const c of cleanups) c();
    return { snap, boundNs };
  }

  // 1. deepseek-account hides 'off' when defaultEffort !== 'off', uses locale.bind('model')
  const c1 = runCase({ provider: 'deepseek-account', defaultEffort: undefined, useBind: true });
  assert.equal(c1.boundNs, 'model');
  assert.equal(c1.snap.choices[0].label, '默认(bind)');
  assert.deepEqual(c1.snap.choices.map((x) => x.effort), [undefined, 'low', 'high']);

  // 2. deepseek-official hides 'off' when defaultEffort is 'high'
  const c2 = runCase({ provider: 'deepseek-official', defaultEffort: 'high', useBind: false });
  assert.deepEqual(c2.snap.choices.map((x) => x.effort), ['low', 'high']);

  // 3. deepseek-account retains 'off' when defaultEffort === 'off'
  const c3 = runCase({ provider: 'deepseek-account', defaultEffort: 'off', useBind: false });
  assert.deepEqual(c3.snap.choices.map((x) => x.effort), ['off', 'low', 'high']);

  // 4. other providers retain 'off'
  const c4 = runCase({ provider: 'other-provider', defaultEffort: 'low', useBind: false });
  assert.deepEqual(c4.snap.choices.map((x) => x.effort), ['off', 'low', 'high']);
});
