"""Bouwt js/vendor/piper/: onnxruntime-web (MIT), piper-phonemize wasm (MIT, met espeak-ng-data GPL-3)
met alleen Nederlands + Engels, en het gekozen Piper-stemmodel (CC0), opgesplitst in delen < 30 MB."""
import os, re, json, shutil, sys
VOICE = sys.argv[1] if len(sys.argv) > 1 else 'nl_NL-pim-medium'
S = '/tmp/claude-0/s/076417430958/scratchpad/'
PW = S + 'pw/diffusionstudio-piper-wasm-1.0.0/package/build/'
ORT = S + 'pw/onnxruntime-web-1.31.1/package/dist/'
OUT = '/home/user/Schooly/js/vendor/piper/'
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    if f.startswith('stem.onnx.part'):
        os.unlink(OUT + f)

# 1. onnxruntime-web (alleen de wasm-variant)
for f in ['ort.wasm.min.js', 'ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm']:
    shutil.copy(ORT + f, OUT + f)

# 2. piper-phonemize: alleen nl_dict en en_dict houden
js = open(PW + 'piper_phonemize.js', encoding='utf-8').read()
data = open(PW + 'piper_phonemize.data', 'rb').read()
m = re.search(r'loadPackage\((\{"files":.*?\})\)', js)
meta = json.loads(m.group(1))
keep, out, pos = [], bytearray(), 0
for f in meta['files']:
    name = f['filename'].split('/')[-1]
    if name.endswith('_dict') and name not in ('nl_dict', 'en_dict'):
        continue
    chunk = data[f['start']:f['end']]
    nf = dict(f); nf['start'] = pos; nf['end'] = pos + len(chunk); pos += len(chunk)
    out += chunk; keep.append(nf)
meta2 = dict(meta); meta2['files'] = keep; meta2['remote_package_size'] = len(out)
js = js.replace(m.group(1), json.dumps(meta2, separators=(',', ':')), 1)
open(OUT + 'piper_phonemize.js', 'w', encoding='utf-8').write(js)
open(OUT + 'piper_phonemize.data', 'wb').write(out)
shutil.copy(PW + 'piper_phonemize.wasm', OUT + 'piper_phonemize.wasm')

# 3. stemmodel in delen (artifact-bestanden mogen niet te groot zijn)
model = open(S + 'hf/' + VOICE + '.onnx', 'rb').read()
PART = 22 * 1024 * 1024
n = 0
for i in range(0, len(model), PART):
    open(OUT + 'stem.onnx.part%d' % n, 'wb').write(model[i:i + PART]); n += 1
cfg = json.load(open(S + 'hf/' + VOICE + '.onnx.json'))
small = {k: cfg[k] for k in ['audio', 'espeak', 'inference', 'phoneme_id_map', 'num_speakers', 'speaker_id_map'] if k in cfg}
small['parts'] = n; small['size'] = len(model); small['name'] = VOICE
json.dump(small, open(OUT + 'stem.json', 'w'), separators=(',', ':'))
open(OUT + 'LICENTIES.txt', 'w').write("""Onderdelen in js/vendor/piper/ (de natuurlijke voorleesstem van Schooly):

- onnxruntime-web 1.31.1 (ort.wasm.min.js, ort-wasm-simd-threaded.*) - (c) Microsoft - MIT-licentie
  https://github.com/microsoft/onnxruntime
- piper-phonemize (WebAssembly-build, npm @diffusionstudio/piper-wasm 1.0.0) - MIT-licentie
  https://github.com/rhasspy/piper-phonemize / https://github.com/wide-video/piper-wasm
  Bevat espeak-ng en espeak-ng-data (GPL-3.0); voor Schooly ingekort tot Nederlands en Engels.
  https://github.com/espeak-ng/espeak-ng
- Stemmodel %s (Piper, rhasspy/piper-voices) - dataset-licentie CC0
  https://huggingface.co/rhasspy/piper-voices
  Opgesplitst in stem.onnx.part* zodat de bestanden klein genoeg zijn; de app plakt ze weer aan elkaar.
""" % VOICE)
tot = sum(os.path.getsize(OUT + f) for f in os.listdir(OUT))
print('parts', n, 'phonemize data', len(out), 'totaal MB %.1f' % (tot / 1e6))
