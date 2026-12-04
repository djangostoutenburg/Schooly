/* Schooly – natuurlijke voorleesstem (Piper, neuraal) die helemaal op het apparaat draait.
   Bestanden: js/vendor/piper/ (zie LICENTIES.txt daar). Wordt pas geladen als hij nodig is. */
const PiperVoice = {
  base: 'js/vendor/piper/',
  state: 'none', // none | loading | ready | error
  progress: 0,
  waiters: [],
  get ready() { return this.state === 'ready'; },

  script(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = res; s.onerror = () => rej(new Error('kon ' + src + ' niet laden'));
      document.head.appendChild(s);
    });
  },
  async buf(url, weight, onBytes) {
    const r = await fetch(url); if (!r.ok) throw new Error(url + ': ' + r.status);
    if (!r.body || !onBytes) return new Uint8Array(await r.arrayBuffer());
    const len = +r.headers.get('content-length') || 0, rd = r.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onBytes(value.length); }
    const out = new Uint8Array(got); let o = 0; parts.forEach(p => { out.set(p, o); o += p.length; }); return out;
  },

  /* delen zijn verpakt als WebAssembly-datamodule (zie LICENTIES.txt): uitpakken naar gewone bytes */
  async unwrap(bytes, len) {
    const { instance } = await WebAssembly.instantiate(bytes);
    return new Uint8Array(instance.exports.m.buffer, 0, len).slice();
  },

  load(onProgress) {
    if (this.ready) return Promise.resolve();
    const p = new Promise((res, rej) => this.waiters.push([res, rej]));
    if (onProgress) this.onProgress = onProgress;
    if (this.state === 'loading') return p;
    this.state = 'loading'; this.progress = 0;
    (async () => {
      const cfg = await (await fetch(this.base + 'stem.json')).json();
      this.cfg = cfg;
      const total = cfg.size + 4.2e6 + 15e6 + 0.7e6; let done = 0;
      const tick = n => { done += n; this.progress = Math.min(.99, done / total); if (this.onProgress) this.onProgress(this.progress); };
      await Promise.all([this.script(this.base + 'ort.wasm.min.js'), this.script(this.base + 'piper_phonemize.js')]);
      const [phWasm, phData] = await Promise.all([this.buf(this.base + 'piper_phonemize.wasm', 0, tick), this.buf(this.base + 'phonemize-data.wasm', 0, tick)]);
      this.phWasm = phWasm; this.phData = await this.unwrap(phData, cfg.dataSize);
      const parts = await Promise.all(Array.from({ length: cfg.parts }, (_, i) => this.buf(this.base + 'stem' + i + '.wasm', 0, tick).then(b => this.unwrap(b, cfg.partSizes[i]))));
      const model = new Uint8Array(cfg.size); let o = 0; parts.forEach(x => { model.set(x, o); o += x.length; });
      const ort = window.ort;
      ort.env.wasm.wasmPaths = new URL(this.base, location.href).href;
      ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
      ort.env.wasm.proxy = false;
      this.session = await ort.InferenceSession.create(model, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
      tick(15e6);
      this.state = 'ready'; this.progress = 1; if (this.onProgress) this.onProgress(1);
      this.waiters.splice(0).forEach(([r]) => r());
    })().catch(e => {
      console.warn('Piper-stem laden mislukt:', e);
      this.state = 'error';
      this.waiters.splice(0).forEach(([, j]) => j(e));
      setTimeout(() => { if (this.state === 'error') this.state = 'none'; }, 1000);
    });
    return p;
  },

  /* tekst -> fonemen (espeak-ng) -> nummers voor het model */
  phonemeIds(text) {
    return new Promise((resolve, reject) => {
      let out = null;
      window.createPiperPhonemize({
        print: d => { try { out = JSON.parse(d).phoneme_ids; resolve(out); } catch (e) { } },
        printErr: () => { },
        wasmBinary: this.phWasm,
        getPreloadedPackage: () => this.phData.buffer.slice(0),
        locateFile: u => this.base + u
      }).then(mod => {
        try { mod.callMain(['-l', this.cfg.espeak.voice, '--input', JSON.stringify([{ text }]), '--espeak_data', '/espeak-ng-data']); } catch (e) { if (!out) reject(e); }
        setTimeout(() => { if (!out) reject(new Error('geen fonemen')); }, 4000);
      }, reject);
    });
  },

  async synth(text, lengthScale = 1) {
    const ids = await this.phonemeIds(text);
    const ort = window.ort, inf = this.cfg.inference || {};
    const feeds = {
      input: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
      input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
      scales: new ort.Tensor('float32', Float32Array.from([inf.noise_scale ?? .667, (inf.length_scale ?? 1) * lengthScale, inf.noise_w ?? .8]), [3])
    };
    if (this.cfg.num_speakers > 1) feeds.sid = new ort.Tensor('int64', BigInt64Array.from([0n]), [1]);
    const r = await this.session.run(feeds);
    return r.output.data;
  },

  wavUrl(pcm) {
    const rate = (this.cfg.audio && this.cfg.audio.sample_rate) || 22050, n = pcm.length;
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
