/* Slimzy – rekent de stem van Olli uit in een apart proces (Web Worker), zodat de app zelf soepel blijft
   terwijl Olli praat. Krijgt de modellen van js/stem.js en geeft per zin het geluid terug. */
let O, S = {}, styles = {}, cfg;
const T = (type, data, dims) => new O.Tensor(type, data, dims);
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const randn = (n, seed) => { const R = rng(seed), a = new Float32Array(n); for (let i = 0; i < n; i += 2) { const u = 1 - R(), v = R(), r = Math.sqrt(-2 * Math.log(u)); a[i] = r * Math.cos(2 * Math.PI * v); if (i + 1 < n) a[i + 1] = r * Math.sin(2 * Math.PI * v); } return a; };

async function init(m) {
  importScripts(m.base + 'ort.wasm.min.js');
  O = self.ort; cfg = m.cfg;
  O.env.wasm.wasmPaths = m.base;
  O.env.wasm.wasmBinary = m.ortWasm;
  O.env.wasm.numThreads = self.crossOriginIsolated ? Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)) : 1;
  O.env.wasm.proxy = false;
  const opt = { executionProviders: ['wasm'], graphOptimizationLevel: 'all' };
  for (const k of ['dp', 'te', 've', 'voc']) { S[k] = await O.InferenceSession.create(new Uint8Array(m.models[k]), opt); m.models[k] = null; }
  for (const [k, s] of Object.entries(cfg.styles)) styles[k] = { ttl: T('float32', Float32Array.from(s.ttl.data), s.ttl.dims), dp: T('float32', Float32Array.from(s.dp.data), s.dp.dims) };
  return { threads: O.env.wasm.numThreads };
}

async function make(m) {
  const st = styles[m.style] || styles.vrouw, L = m.ids.length;
  const textIds = T('int64', BigInt64Array.from(m.ids.map(BigInt)), [1, L]);
  const textMask = T('float32', new Float32Array(L).fill(1), [1, 1, L]);
  const [durT] = Object.values(await S.dp.run({ text_ids: textIds, style_dp: st.dp, text_mask: textMask }));
  const dur = durT.data[0] / m.speed;
  const [emb] = Object.values(await S.te.run({ text_ids: textIds, style_ttl: st.ttl, text_mask: textMask }));
  const sr = cfg.sampleRate, chunk = cfg.baseChunk * cfg.compress, len = Math.max(1, Math.ceil(dur * sr / chunk)), dim = cfg.latentDim * cfg.compress;
  let xt = T('float32', randn(dim * len, m.seed || 1), [1, dim, len]);
  const lmask = T('float32', new Float32Array(len).fill(1), [1, 1, len]), total = T('float32', Float32Array.from([m.steps]), [1]);
  for (let s = 0; s < m.steps; s++) {
    const out = await S.ve.run({ noisy_latent: xt, text_emb: emb, style_ttl: st.ttl, text_mask: textMask, latent_mask: lmask, current_step: T('float32', Float32Array.from([s]), [1]), total_step: total });
    xt = Object.values(out)[0];
  }
  const [wav] = Object.values(await S.voc.run({ latent: xt }));
  const n = Math.min(wav.data.length, Math.round(dur * sr) + Math.round(sr * .05));
  return wav.data.slice(0, n);
}

self.onmessage = async e => {
  const m = e.data;
  try {
    if (m.type === 'init') self.postMessage({ id: m.id, ok: true, info: await init(m) });
    else if (m.type === 'make') { const pcm = await make(m); self.postMessage({ id: m.id, ok: true, pcm }, [pcm.buffer]); }
  } catch (err) { self.postMessage({ id: m.id, ok: false, msg: String((err && err.message) || err) }); }
};
