/* Slimzy – natuurlijke voorleesstemmen (Piper, neuraal) die helemaal op het apparaat draaien.
   Bestanden: js/vendor/piper/ (zie LICENTIES.txt daar). Alles wordt pas geladen als het nodig is,
   en per stemmodel maar één keer. */
const PiperVoice = {
  base: 'js/vendor/piper/',
  PH_DATA_SIZE: 1052679, // grootte van piper_phonemize.data in phonemize-data.wasm
  /* kind = de vrouwenstem, hoger afgespeeld (er is geen Nederlandse kinderstem) */
  VOICES: { man: { model: 'man', pitch: 1 }, vrouw: { model: 'vrouw', pitch: 1 }, kind: { model: 'vrouw', pitch: 1.24 } },
  models: {},   // model -> { state, cfg, session, waiters, progress }
  progress: 0,

  voice(key) { return this.VOICES[key] || this.VOICES.man; },
  ready(key) { const m = this.models[this.voice(key).model]; return !!(m && m.state === 'ready'); },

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
  /* delen zijn verpakt als WebAssembly-datamodule (zie LICENTIES.txt): uitpakken naar gewone bytes */
  async unwrap(bytes, len) {
    const { instance } = await WebAssembly.instantiate(bytes);
    return new Uint8Array(instance.exports.m.buffer, 0, len).slice();
  },

  /* ---------- blijvend bewaren op het apparaat ----------
     Na de eerste download staan de stembestanden in de opslag van de browser (Cache Storage,
     anders IndexedDB). Daarna laadt de stem vanaf het apparaat zelf: niet opnieuw downloaden. */
  DB: 'schooly-stemmen-v1',
  ck(key) { return location.origin + '/__schooly-stem/' + encodeURIComponent(key); },
  idb(op, key, val) {
    return new Promise((res, rej) => {
      const q = indexedDB.open(this.DB, 1);
      q.onupgradeneeded = () => q.result.createObjectStore('f');
      q.onerror = () => rej(q.error);
      q.onsuccess = () => {
        const db = q.result, tx = db.transaction('f', op === 'get' ? 'readonly' : 'readwrite'), st = tx.objectStore('f');
        const r = op === 'get' ? st.get(key) : st.put(val, key);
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
  /* haal een reeks bestanden: eerst uit de opslag, de rest downloaden (met voortgang) en daarna bewaren */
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
  /* staat deze stem al op het apparaat? */
  async isKept(key) { const m = this.voice(key).model; try { const cfg = await (await fetch(this.base + m + '/stem.json')).json(); return !!(await this.kept(this.modelKey(m, cfg))); } catch (e) { return false; } },
  modelKey(name, cfg) { return 'model-' + name + '-' + cfg.name + '-' + cfg.size; },

  /* gedeelde onderdelen: onnxruntime-web en de uitspraak-module (één keer voor alle stemmen) */
  runtime(onProgress) {
    if (!this.rt) this.rt = (async () => {
      await Promise.all([this.script(this.base + 'ort.wasm.min.js'), this.script(this.base + 'piper_phonemize.js')]);
      const [phWasm, phData, ortWasm] = await this.fetchAll([
        { key: 'piper_phonemize.wasm', size: 635212, get: t => this.buf(this.base + 'piper_phonemize.wasm', t) },
        { key: 'piper_phonemize.data', size: 1052711, get: t => this.buf(this.base + 'phonemize-data.wasm', t).then(b => this.unwrap(b, this.PH_DATA_SIZE)) },
        { key: 'ort-wasm-simd-threaded-1.31.1', size: 14848852, get: t => this.buf(this.base + 'ort-wasm-simd-threaded.wasm', t) }
      ], onProgress);
      this.phWasm = phWasm; this.phData = phData;
      const ort = window.ort;
      ort.env.wasm.wasmPaths = new URL(this.base, location.href).href;
      ort.env.wasm.wasmBinary = ortWasm.buffer.byteLength === ortWasm.length ? ortWasm.buffer : ortWasm.slice().buffer;
      ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
      ort.env.wasm.proxy = false;
    })().catch(e => { this.rt = null; throw e; });
    return this.rt;
  },

  load(key, onProgress) {
    const name = this.voice(key).model;
    const m = this.models[name] || (this.models[name] = { state: 'none', waiters: [] });
    if (m.state === 'ready') return Promise.resolve(m);
    const p = new Promise((res, rej) => m.waiters.push([res, rej]));
    m.onProgress = onProgress || m.onProgress;
    if (m.state === 'loading') return p;
    m.state = 'loading'; m.progress = 0;
    const prog = x => { m.progress = x; if (m.onProgress) m.onProgress(x); };
    (async () => {
      let cfg;
      try { cfg = await (await fetch(this.base + name + '/stem.json')).json(); this.keep('cfg-' + name, new TextEncoder().encode(JSON.stringify(cfg))); }
      catch (e) { const b = await this.kept('cfg-' + name); if (!b) throw e; cfg = JSON.parse(new TextDecoder().decode(b)); }
      m.cfg = cfg;
      await this.runtime(x => prog(x * .2));
      const [model] = await this.fetchAll([{ key: this.modelKey(name, cfg), size: cfg.size, get: async t => {
        const parts = await Promise.all(cfg.partSizes.map((len, i) => this.buf(this.base + name + '/stem' + i + '.wasm', t).then(b => this.unwrap(b, len))));
        const all = new Uint8Array(cfg.size); let o = 0; parts.forEach(x => { all.set(x, o); o += x.length; }); return all;
      } }], x => prog(.2 + x * .8));
      m.session = await window.ort.InferenceSession.create(model, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
      m.state = 'ready'; m.progress = 1; if (m.onProgress) m.onProgress(1);
      m.waiters.splice(0).forEach(([r]) => r(m));
    })().catch(e => {
      console.warn('Stem laden mislukt:', e);
      m.state = 'none';
      m.waiters.splice(0).forEach(([, j]) => j(e));
    });
    return p;
  },

  /* tekst -> fonemen (espeak-ng) -> nummers voor het model. Engels krijgt Engelse uitspraak. */
  phonemeIds(text, lang) {
    return new Promise((resolve, reject) => {
      let out = null;
      window.createPiperPhonemize({
        print: d => { try { out = JSON.parse(d).phoneme_ids; resolve(out); } catch (e) { } },
        printErr: () => { },
        wasmBinary: this.phWasm,
        getPreloadedPackage: () => this.phData.buffer.slice(0),
        locateFile: u => this.base + u
      }).then(mod => {
        try { mod.callMain(['-l', lang, '--input', JSON.stringify([{ text }]), '--espeak_data', '/espeak-ng-data']); } catch (e) { if (!out) reject(e); }
        setTimeout(() => { if (!out) reject(new Error('geen fonemen')); }, 4000);
      }, reject);
    });
  },

  /* maakt een stukje tekst en geeft een WAV-adres terug */
  /* mood: hoe de zin klinkt (toonhoogte, tempo, levendigheid, pauze erna), zie Speech.mood */
  async speak(key, text, { tempo = 1, english = false, mood = null } = {}) {
    const v = this.voice(key), m = await this.load(key), cfg = m.cfg, inf = cfg.inference || {};
    const md = mood || { pitch: 1, len: 1, noise: inf.noise_scale ?? .667, nw: inf.noise_w ?? .8, pause: .2 }, pitch = v.pitch * md.pitch;
    const ids = await this.phonemeIds(text, english ? 'en-us' : cfg.espeak.voice);
    const ort = window.ort;
    const feeds = {
      input: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
      input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
      /* een hogere stem (kind) wordt sneller afgespeeld: daarom hier langzamer maken, dan blijft het tempo gelijk */
      scales: new ort.Tensor('float32', Float32Array.from([md.noise, (inf.length_scale ?? 1) * tempo * md.len * pitch, md.nw]), [3])
    };
    if (cfg.num_speakers > 1) feeds.sid = new ort.Tensor('int64', BigInt64Array.from([0n]), [1]);
    const r = await m.session.run(feeds);
    return this.wavUrl(r.output.data, Math.round(((cfg.audio && cfg.audio.sample_rate) || 22050) * pitch), md.pause);
  },

  wavUrl(pcm, rate, pause = 0) {
    /* zachte uitloop + korte stilte erachter: klinkt als ademhalen tussen zinnen */
    const tail = Math.round(rate * pause);
    if (tail > 0) { const x = new Float32Array(pcm.length + tail); x.set(pcm); pcm = x; }
    const n = pcm.length;
    let peak = 0; for (let i = 0; i < n; i++) { const a = Math.abs(pcm[i]); if (a > peak) peak = a; }
    const gain = peak > 0 ? Math.min(3, .92 / peak) : 1;
    const b = new DataView(new ArrayBuffer(44 + n * 2));
    const w = (o, s) => { for (let i = 0; i < s.length; i++) b.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
    b.setUint32(24, rate, true); b.setUint32(28, rate * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, pcm[i] * gain)) * 32767, true);
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  }
};
