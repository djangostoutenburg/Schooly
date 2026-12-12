/* Slimzy – de voorleesstem van Olli: Supertonic 3 (neuraal, natuurlijk, met intonatie), helemaal op het apparaat.
   Bestanden: js/vendor/supertonic/ (zie LICENTIES.txt daar). Alles wordt pas geladen als het nodig is, één keer
   (± 127 MB, daarna bewaard op het apparaat). Er wordt niets verstuurd.
   De drie stemmen (vrouw, man, kind) gebruiken hetzelfde model, alleen een andere stemkleur: één download voor alle drie.

   Hoe het werkt: tekst -> tekens -> duur voorspellen -> tekst-codering -> in een paar stappen van ruis naar spraak
   (vector_estimator) -> vocoder maakt er geluid van. */
const Stem = {
  base: 'js/vendor/supertonic/',
  ORT: 'ort-wasm-simd-threaded-1.31.1',
  /* kind = de lichtste vrouwenstem, iets hoger afgespeeld */
  VOICES: { vrouw: { style: 'vrouw', pitch: 1 }, man: { style: 'man', pitch: 1 }, kind: { style: 'kind', pitch: 1.12 } },
  STEPS: 5, /* minder stappen klinkt hol en ruisig ('tunnel'): nooit lager */
  rtf: 0, /* rekentijd gedeeld door spreektijd van de laatste zin (alleen ter info) */
  state: 'none', waiters: [], progress: 0,

  voice(key) { return this.VOICES[key] || this.VOICES.vrouw; },
  ready() { return this.state === 'ready'; },

  script(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = res; s.onerror = () => rej(new Error('kon ' + src + ' niet laden'));
      document.head.appendChild(s);
    });
  },
  async buf(url, onBytes) {
    const r = await fetch(url); if (!r.ok) throw new Error(url + ': ' + r.status);
    if (!r.body || !onBytes) return new Uint8Array(await r.arrayBuffer());
    const rd = r.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onBytes(value.length); }
    const out = new Uint8Array(got); let o = 0; parts.forEach(p => { out.set(p, o); o += p.length; }); return out;
  },
  /* delen zijn verpakt als WebAssembly-datamodule (zie tools/wasmpack_lib.py): uitpakken naar gewone bytes */
  async unwrap(bytes, len) {
    const { instance } = await WebAssembly.instantiate(bytes);
    return new Uint8Array(instance.exports.m.buffer, 0, len).slice();
  },

  /* ---------- blijvend bewaren op het apparaat (Cache Storage, anders IndexedDB) ---------- */
  DB: 'schooly-stemmen-v1',
  ck(key) { return location.origin + '/__schooly-stem/' + encodeURIComponent(key); },
  idb(op, key, val) {
    return new Promise((res, rej) => {
      const q = indexedDB.open(this.DB, 1);
      q.onupgradeneeded = () => q.result.createObjectStore('f');
      q.onerror = () => rej(q.error);
      q.onsuccess = () => {
        const db = q.result, tx = db.transaction('f', op === 'get' ? 'readonly' : 'readwrite'), st = tx.objectStore('f');
        const r = op === 'get' ? st.get(key) : op === 'del' ? st.delete(key) : st.put(val, key);
        r.onsuccess = () => { res(op === 'get' ? (r.result ? new Uint8Array(r.result) : null) : true); db.close(); };
        r.onerror = () => { rej(r.error); db.close(); };
      };
    });
  },
  async kept(key) {
    try { if (self.caches) { const r = await (await caches.open(this.DB)).match(this.ck(key)); if (r) return new Uint8Array(await r.arrayBuffer()); } } catch (e) { }
    try { if (self.indexedDB) return await this.idb('get', key); } catch (e) { }
    return null;
  },
  async keep(key, bytes) {
    try { if (self.caches) { await (await caches.open(this.DB)).put(this.ck(key), new Response(bytes)); return true; } } catch (e) { }
    try { if (self.indexedDB) { await this.idb('put', key, bytes); return true; } } catch (e) { }
    return false;
  },
  /* de oude Piper-stemmen (± 77 MB per stem) opruimen: die worden niet meer gebruikt */
  async cleanOld() {
    try {
      if (!self.caches) return; const c = await caches.open(this.DB);
      for (const r of await c.keys()) { const k = decodeURIComponent(r.url.split('/__schooly-stem/')[1] || ''); if (/^model-(man|vrouw)-nl_|^piper_phonemize|^cfg-(man|vrouw)$/.test(k)) await c.delete(r); }
    } catch (e) { }
  },
  async fetchAll(items, onProgress) {
    const out = await Promise.all(items.map(it => this.kept(it.key)));
    const missing = items.filter((_, k) => !out[k]);
    if (missing.length) {
      const total = missing.reduce((a, it) => a + it.size, 0); let done = 0;
      const tick = n => { done += n; this.progress = Math.min(.99, done / total); if (onProgress) onProgress(this.progress); };
      await Promise.all(items.map(async (it, k) => {
        if (out[k]) return;
        out[k] = await it.get(tick);
        await this.keep(it.key, out[k]);
      }));
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { }
    }
    return out;
  },
  async config() {
    if (this.cfg) return this.cfg;
    try { this.cfg = await (await fetch(this.base + 'stem.json')).json(); this.keep('cfg-supertonic', new TextEncoder().encode(JSON.stringify(this.cfg))); }
    catch (e) { const b = await this.kept('cfg-supertonic'); if (!b) throw e; this.cfg = JSON.parse(new TextDecoder().decode(b)); }
    return this.cfg;
  },
  partKey(short, cfg) { return 'st-' + short + '-' + cfg.name + '-' + cfg.models[short].size; },
  /* staat de stem al op het apparaat? */
  async isKept() { try { if (!this.cfg && !(await this.kept('cfg-supertonic'))) return false; const cfg = await this.config(); return !!(await this.kept(this.partKey('voc', cfg))); } catch (e) { return false; } },

  load(key, onProgress) {
    if (this.state === 'ready') return Promise.resolve(this);
    const p = new Promise((res, rej) => this.waiters.push([res, rej]));
    this.onProgress = onProgress || this.onProgress;
    if (this.state === 'loading') return p;
    this.state = 'loading'; this.progress = 0;
    const prog = x => { this.progress = x; if (this.onProgress) this.onProgress(x); };
    (async () => {
      const cfg = await this.config();
      const items = [
        { key: this.ORT, size: 14848852, get: t => this.buf(this.base + 'ort-wasm-simd-threaded.wasm', t) },
        { key: 'st-tekens-' + cfg.name, size: 212141, get: t => this.buf(this.base + 'tekens.json', t) },
        ...['dp', 'te', 've', 'voc'].map(s => ({ key: this.partKey(s, cfg), size: cfg.models[s].size, get: async t => {
          const parts = await Promise.all(cfg.models[s].partSizes.map((len, i) => this.buf(this.base + s + i + '.wasm', t).then(b => this.unwrap(b, len))));
          const all = new Uint8Array(cfg.models[s].size); let o = 0; parts.forEach(x => { all.set(x, o); o += x.length; }); return all;
        } }))
      ];
      const [ortWasm, tekens, dp, te, ve, voc] = await this.fetchAll(items, x => prog(x * .92));
      this.indexer = JSON.parse(new TextDecoder().decode(tekens));
      /* eerst proberen in een apart proces (de app blijft dan soepel); lukt dat niet, dan zoals vroeger */
      try {
        await this.startWorker(cfg, ortWasm, { dp, te, ve, voc }); prog(1);
        this.state = 'ready'; this.waiters.splice(0).forEach(([r]) => r(this)); this.cleanOld(); return;
      } catch (e) { console.warn('Stem: apart proces lukt niet, verder zonder', e); this.worker = null; }
      const again = async (u, k) => u.buffer.byteLength ? u : await this.kept(k);
      const [ortW, dpB, teB, veB, vocB] = await Promise.all([again(ortWasm, this.ORT), ...['dp', 'te', 've', 'voc'].map((m, k) => again([dp, te, ve, voc][k], this.partKey(m, cfg)))]);
      await this.script(this.base + 'ort.wasm.min.js');
      const ort = window.ort;
      ort.env.wasm.wasmPaths = new URL(this.base, location.href).href;
      ort.env.wasm.wasmBinary = ortW.buffer.byteLength === ortW.length ? ortW.buffer : ortW.slice().buffer;
      ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
      ort.env.wasm.proxy = false;
      const opt = { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }, mk = b => ort.InferenceSession.create(b, opt);
      this.dp = await mk(dpB); prog(.94); this.te = await mk(teB); prog(.95); this.ve = await mk(veB); prog(.98); this.voc = await mk(vocB);
      this.styles = {};
      for (const [k, s] of Object.entries(cfg.styles)) this.styles[k] = { ttl: new ort.Tensor('float32', Float32Array.from(s.ttl.data), s.ttl.dims), dp: new ort.Tensor('float32', Float32Array.from(s.dp.data), s.dp.dims) };
      this.state = 'ready'; prog(1);
      this.waiters.splice(0).forEach(([r]) => r(this));
      this.cleanOld();
    })().catch(e => {
      console.warn('Stem laden mislukt:', e);
      this.state = 'none'; this.rtFail = e;
      this.waiters.splice(0).forEach(([, j]) => j(e));
    });
    return p;
  },

  /* ---------- apart rekenproces (Web Worker) ---------- */
  worker: null, wid: 0, wwait: {}, threads: 1,
  wcall(msg, transfer = []) {
    return new Promise((res, rej) => { const id = ++this.wid; this.wwait[id] = [res, rej]; this.worker.postMessage({ ...msg, id }, transfer); });
  },
  startWorker(cfg, ortWasm, models) {
    const own = u => u.byteOffset === 0 && u.byteLength === u.buffer.byteLength ? u.buffer : u.slice().buffer;
    const w = this.worker = new Worker('js/stem-worker.js');
    const failAll = err => { for (const k in this.wwait) { this.wwait[k][1](err); delete this.wwait[k]; } };
    w.onmessage = e => { const d = e.data, p = this.wwait[d.id]; if (!p) return; delete this.wwait[d.id]; d.ok ? p[0](d) : p[1](new Error(d.msg)); };
    w.onerror = e => { failAll(new Error((e && e.message) || 'stem-proces fout')); };
    const bufs = { ortWasm: own(ortWasm), models: {} }; for (const k in models) bufs.models[k] = own(models[k]);
    const go = this.wcall({ type: 'init', base: new URL(this.base, location.href).href, cfg, ...bufs }, [bufs.ortWasm, ...Object.values(bufs.models)]);
    const late = new Promise((_, rej) => setTimeout(() => rej(new Error('stem-proces start niet')), 60000));
    return Promise.race([go, late]).then(d => { this.threads = d.info.threads; }, e => { try { w.terminate(); } catch (x) { } throw e; });
  },

  /* tekst klaarmaken zoals het model hem kent (zelfde stappen als de Supertonic-bibliotheek) */
  prep(text, lang) {
    let t = text.normalize('NFKD');
    const rep = { '–': '-', '‑': '-', '—': '-', '¯': ' ', '_': ' ', '“': '"', '”': '"', '‘': "'", '’': "'", '´': "'", '`': "'", '[': ' ', ']': ' ', '|': ' ', '/': ' ', '#': ' ', '→': ' ', '←': ' ' };
    for (const [a, b] of Object.entries(rep)) t = t.split(a).join(b);
    t = t.replace(/[\u2665\u2606\u2661\u00a9\\]/g, '').replace(/ ([,.!?;:'])/g, '$1').replace(/(["'`])\1+/g, '$1').replace(/\s+/g, ' ').trim();
    if (!/[.!?;:,'")\]}…]$/.test(t)) t += '.';
    t = `<${lang}>${t}</${lang}>`;
    const ids = []; for (const ch of t) { const c = ch.codePointAt(0); const v = c < this.indexer.length ? this.indexer[c] : -1; if (v >= 0) ids.push(v); }
    return ids;
  },
  /* vaste startruis: elke zin krijgt dezelfde klank */
  SEED: 20261206,
  rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
  randn(n, seed) { const R = this.rng(seed), a = new Float32Array(n); for (let i = 0; i < n; i += 2) { const u = 1 - R(), v = R(), r = Math.sqrt(-2 * Math.log(u)); a[i] = r * Math.cos(2 * Math.PI * v); if (i + 1 < n) a[i + 1] = r * Math.sin(2 * Math.PI * v); } return a; },

  /* maakt één zin en geeft een WAV-adres terug.
     mood (zie Speech.mood): tempo, toonhoogte en een pauze erna, zodat Olli blij, rustig of vragend klinkt */
  /* Eén rekenklus tegelijk, in een wachtrij. Voorlezen gaat altijd voor; 'vooruit maken' (bg) alleen als Olli stil is,
     zodat het nooit het voorlezen ophoudt. */
  queue: [], running: false,
  speak(key, text, opts = {}, bg = false) {
    const job = { run: () => this.make(key, text, opts), bg };
    const p = new Promise((res, rej) => { job.res = res; job.rej = rej; });
    p.job = job; this.put(job); this.pump(); return p;
  },
  put(job) { const k = job.bg ? -1 : this.queue.findIndex(j => j.bg); if (k < 0) this.queue.push(job); else this.queue.splice(k, 0, job); },
  promote(job) { const k = this.queue.indexOf(job); if (k < 0 || !job.bg) return; this.queue.splice(k, 1); job.bg = false; this.put(job); this.pump(); },
  pump() {
    if (this.running) return;
    const busy = document.body.classList.contains('talking');
    const k = this.queue.findIndex(j => !j.bg || !busy); if (k < 0) return;
    const job = this.queue.splice(k, 1)[0]; this.running = true;
    job.run().then(job.res, job.rej).finally(() => { this.running = false; setTimeout(() => this.pump(), 0); });
  },
  async make(key, text, { tempo = 1, english = false, mood = null, steps = this.STEPS } = {}) {
    await this.load(key);
    const t0 = performance.now();
    const cfg = this.cfg, v = this.voice(key), sr = cfg.sampleRate;
    /* toonhoogte blijft altijd gelijk (anders klinkt Olli als een andere stem); gevoel zit in tempo en pauzes */
    const md = mood || { len: 1, pause: .15 }, pitch = v.pitch;
    const ids = this.prep(text, english ? 'en' : 'nl'); if (!ids.length) return null;
    /* tempo: groter = langzamer. Hoger afspelen (toonhoogte) maakt het ook sneller: dat wordt hier gecompenseerd */
    const speed = Math.max(.7, Math.min(2, 1.05 / (tempo * md.len) / pitch));
    const raw = this.worker ? (await this.wcall({ type: 'make', ids, style: v.style, speed, steps, seed: this.SEED })).pcm : await this.makeHere(v, ids, speed, steps);
    const pcm = this.trim(raw, sr);
    this.rtf = (performance.now() - t0) / 1000 / (pcm.length / sr / pitch);
    return this.wavUrl(pcm, Math.round(sr * pitch), md.pause);
  },
  /* zonder apart proces: hier op de pagina rekenen */
  async makeHere(v, ids, speed, steps) {
    const ort = window.ort, cfg = this.cfg, st = this.styles[v.style] || this.styles.vrouw, L = ids.length;
    const textIds = new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, L]);
    const textMask = new ort.Tensor('float32', new Float32Array(L).fill(1), [1, 1, L]);
    const [durT] = Object.values(await this.dp.run({ text_ids: textIds, style_dp: st.dp, text_mask: textMask }));
    const dur = durT.data[0] / speed;
    const [emb] = Object.values(await this.te.run({ text_ids: textIds, style_ttl: st.ttl, text_mask: textMask }));
    const sr = cfg.sampleRate, chunk = cfg.baseChunk * cfg.compress, len = Math.max(1, Math.ceil(dur * sr / chunk)), dim = cfg.latentDim * cfg.compress;
    let xt = new ort.Tensor('float32', this.randn(dim * len, this.SEED), [1, dim, len]);
    const lmask = new ort.Tensor('float32', new Float32Array(len).fill(1), [1, 1, len]), total = new ort.Tensor('float32', Float32Array.from([steps]), [1]);
    for (let s = 0; s < steps; s++) {
      const out = await this.ve.run({ noisy_latent: xt, text_emb: emb, style_ttl: st.ttl, text_mask: textMask, latent_mask: lmask, current_step: new ort.Tensor('float32', Float32Array.from([s]), [1]), total_step: total });
      xt = Object.values(out)[0];
    }
    const [wav] = Object.values(await this.voc.run({ latent: xt }));
    const n = Math.min(wav.data.length, Math.round(dur * sr) + Math.round(sr * .05));
    return wav.data.subarray(0, n);
  },

  /* knipt de stilte aan begin en eind weg, zodat zinnen vloeiend op elkaar aansluiten */
  trim(pcm, sr) {
    const win = Math.round(sr * .01); let peak = 0;
    for (let i = 0; i < pcm.length; i++) { const a = Math.abs(pcm[i]); if (a > peak) peak = a; }
    const th = peak * .06, loud = i => { for (let j = i; j < Math.min(pcm.length, i + win); j++) if (Math.abs(pcm[j]) > th) return true; return false; };
    let a = 0; while (a < pcm.length && !loud(a)) a += win;
    let b = pcm.length - win; while (b > a && !loud(b)) b -= win;
    a = Math.max(0, a - Math.round(sr * .04)); b = Math.min(pcm.length, b + win + Math.round(sr * .08));
    return b > a ? pcm.subarray(a, b) : pcm;
  },

  wavUrl(pcm, rate, pause = 0) {
    /* zachte uitloop + korte stilte erachter: klinkt als ademhalen tussen zinnen */
    const tail = Math.round(rate * pause), fade = Math.min(pcm.length, Math.round(rate * .03));
    const x = new Float32Array(pcm.length + tail); x.set(pcm);
    for (let i = 0; i < fade; i++) x[pcm.length - 1 - i] *= i / fade;
    const n = x.length;
    let peak = 0; for (let i = 0; i < n; i++) { const a = Math.abs(x[i]); if (a > peak) peak = a; }
    const gain = peak > 0 ? Math.min(1.6, .9 / peak) : 1;
    const b = new DataView(new ArrayBuffer(44 + n * 2));
    const w = (o, s) => { for (let i = 0; i < s.length; i++) b.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
    b.setUint32(24, rate, true); b.setUint32(28, rate * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i] * gain)) * 32767, true);
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  }
};
