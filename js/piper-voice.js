/* Schooly – natuurlijke voorleesstemmen (Piper, neuraal) die helemaal op het apparaat draaien.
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

  /* gedeelde onderdelen: onnxruntime-web en de uitspraak-module (één keer voor alle stemmen) */
  runtime(tick) {
    if (!this.rt) this.rt = (async () => {
      await Promise.all([this.script(this.base + 'ort.wasm.min.js'), this.script(this.base + 'piper_phonemize.js')]);
      const [phWasm, phData] = await Promise.all([this.buf(this.base + 'piper_phonemize.wasm', tick), this.buf(this.base + 'phonemize-data.wasm', tick)]);
      this.phWasm = phWasm; this.phData = await this.unwrap(phData, this.PH_DATA_SIZE);
      const ort = window.ort;
      ort.env.wasm.wasmPaths = new URL(this.base, location.href).href;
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
    (async () => {
      const cfg = m.cfg = await (await fetch(this.base + name + '/stem.json')).json();
      const total = cfg.size + (this.rt ? 0 : 1.7e6) + 15e6; let done = 0;
      const tick = n => { done += n; m.progress = this.progress = Math.min(.99, done / total); if (m.onProgress) m.onProgress(m.progress); };
      await this.runtime(tick);
      const parts = await Promise.all(cfg.partSizes.map((len, i) => this.buf(this.base + name + '/stem' + i + '.wasm', tick).then(b => this.unwrap(b, len))));
      const model = new Uint8Array(cfg.size); let o = 0; parts.forEach(x => { model.set(x, o); o += x.length; });
      m.session = await window.ort.InferenceSession.create(model, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
      tick(15e6);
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
  async speak(key, text, { tempo = 1, english = false } = {}) {
    const v = this.voice(key), m = await this.load(key), cfg = m.cfg, inf = cfg.inference || {};
    const ids = await this.phonemeIds(text, english ? 'en-us' : cfg.espeak.voice);
    const ort = window.ort;
    const feeds = {
      input: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
      input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
      /* een hogere stem (kind) wordt sneller afgespeeld: daarom hier langzamer maken, dan blijft het tempo gelijk */
      scales: new ort.Tensor('float32', Float32Array.from([inf.noise_scale ?? .667, (inf.length_scale ?? 1) * tempo * v.pitch, inf.noise_w ?? .8]), [3])
    };
    if (cfg.num_speakers > 1) feeds.sid = new ort.Tensor('int64', BigInt64Array.from([0n]), [1]);
    const r = await m.session.run(feeds);
    return this.wavUrl(r.output.data, Math.round(((cfg.audio && cfg.audio.sample_rate) || 22050) * v.pitch));
  },

  wavUrl(pcm, rate) {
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
