"""Zet de Piper-stemmodellen in js/vendor/piper/<map>/ als WebAssembly-datamodules (stem0.wasm, ...) + stem.json.
Gebruik: python3 tools/build_voices.py <map met .onnx en .onnx.json-bestanden>
De runtime-bestanden (onnxruntime-web, piper-phonemize) maakt tools/build_piper.py."""
import os, sys, json, importlib.util
HF = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'js', 'vendor', 'piper')
spec = importlib.util.spec_from_file_location('wp', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wasmpack_lib.py'))
wp = importlib.util.module_from_spec(spec); spec.loader.exec_module(wp)
VOICES = {'man': 'nl_NL-pim-medium', 'vrouw': 'nl_BE-nathalie-medium'}
PART = 22 * 1024 * 1024
for folder, voice in VOICES.items():
    d = os.path.join(OUT, folder); os.makedirs(d, exist_ok=True)
    for f in os.listdir(d): os.unlink(os.path.join(d, f))
    model = open(os.path.join(HF, voice + '.onnx'), 'rb').read()
    sizes = []
    for n, i in enumerate(range(0, len(model), PART)):
        chunk = model[i:i + PART]; sizes.append(len(chunk))
        open(os.path.join(d, 'stem%d.wasm' % n), 'wb').write(wp.pack(chunk))
    cfg = json.load(open(os.path.join(HF, voice + '.onnx.json')))
    small = {k: cfg[k] for k in ['audio', 'espeak', 'inference', 'phoneme_id_map', 'num_speakers', 'speaker_id_map'] if k in cfg}
    small.update(parts=len(sizes), size=len(model), partSizes=sizes, name=voice)
    json.dump(small, open(os.path.join(d, 'stem.json'), 'w'), separators=(',', ':'))
    print(folder, voice, sizes)
