"""Zet de Supertonic 3-stem in js/vendor/supertonic/ als WebAssembly-datamodules (<deel>N.wasm) + stem.json + tekens.json.
Gebruik: python3 tools/build_supertonic.py <map met verkleinde onnx-bestanden> <map met voice_styles> <map met tts.json en unicode_indexer.json>

De onnx-bestanden zijn vooraf verkleind (zie tools/shrink_supertonic.py):
  - duration_predictor, text_encoder, vector_estimator: 8-bit gewichten (dynamische kwantisatie)
  - vocoder: gewichten als 16-bit opgeslagen, met een Cast naar 32-bit (8-bit maakt de stem onverstaanbaar)"""
import os, sys, json, importlib.util
ONNX, STYLES, CFG = sys.argv[1:4]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'js', 'vendor', 'supertonic')
spec = importlib.util.spec_from_file_location('wp', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wasmpack_lib.py'))
wp = importlib.util.module_from_spec(spec); spec.loader.exec_module(wp)
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    if f.endswith('.wasm') and not f.startswith('ort-') or f in ('stem.json', 'tekens.json'): os.unlink(os.path.join(OUT, f))
PART = 22 * 1024 * 1024
MODELS = {'dp': 'duration_predictor', 'te': 'text_encoder', 've': 'vector_estimator', 'voc': 'vocoder'}
VOICES = {'vrouw': 'F1', 'man': 'M1', 'kind': 'F4'}
manifest = {}
for short, name in MODELS.items():
    data = open(os.path.join(ONNX, name + '.onnx'), 'rb').read(); sizes = []
    for n, i in enumerate(range(0, len(data), PART)):
        chunk = data[i:i + PART]; sizes.append(len(chunk))
        open(os.path.join(OUT, '%s%d.wasm' % (short, n)), 'wb').write(wp.pack(chunk))
    manifest[short] = {'size': len(data), 'partSizes': sizes}
    print(short, name, sizes)
tts = json.load(open(os.path.join(CFG, 'tts.json')))
styles = {}
for key, v in VOICES.items():
    s = json.load(open(os.path.join(STYLES, v + '.json')))
    styles[key] = {'name': v, 'ttl': {'dims': s['style_ttl']['dims'], 'data': [round(x, 5) for x in sum(sum(s['style_ttl']['data'], []), [])]},
                   'dp': {'dims': s['style_dp']['dims'], 'data': [round(x, 5) for x in sum(sum(s['style_dp']['data'], []), [])]}}
cfg = {'name': 'supertonic-3-slimzy-1', 'sampleRate': tts['ae']['sample_rate'], 'baseChunk': tts['ae']['base_chunk_size'],
       'compress': tts['ttl']['chunk_compress_factor'], 'latentDim': tts['ttl']['latent_dim'], 'models': manifest, 'styles': styles}
json.dump(cfg, open(os.path.join(OUT, 'stem.json'), 'w'), separators=(',', ':'))
idx = json.load(open(os.path.join(CFG, 'unicode_indexer.json')))
json.dump(idx, open(os.path.join(OUT, 'tekens.json'), 'w'), separators=(',', ':'))
print('klaar', sum(m['size'] for m in manifest.values()) // 1e6, 'MB')
