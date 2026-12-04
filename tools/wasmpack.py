"""Verpakt binaire delen (stemmodel, phonemize-data) als geldige WebAssembly-modules met één datasegment,
zodat de artifact-server ze als .wasm kan serveren. De app leest ze terug via WebAssembly.instantiate."""
import os, json
OUT = '/home/user/Schooly/js/vendor/piper/'

def leb(n):
    b = bytearray()
    while True:
        x = n & 0x7f; n >>= 7
        if n: b.append(x | 0x80)
        else: b.append(x); return bytes(b)

def section(i, body): return bytes([i]) + leb(len(body)) + body

def pack(data):
    pages = max(1, (len(data) + 65535) // 65536)
    mem = section(5, leb(1) + b'\x00' + leb(pages))
    exp = section(7, leb(1) + leb(1) + b'm' + b'\x02' + leb(0))
    seg = leb(1) + b'\x00' + b'\x41\x00\x0b' + leb(len(data)) + data
    return b'\x00asm\x01\x00\x00\x00' + mem + exp + section(11, seg)

cfg = json.load(open(OUT + 'stem.json'))
sizes = []
for i in range(cfg['parts']):
    src = OUT + 'stem.onnx.part%d' % i
    d = open(src, 'rb').read(); sizes.append(len(d))
    open(OUT + 'stem%d.wasm' % i, 'wb').write(pack(d)); os.unlink(src)
d = open(OUT + 'piper_phonemize.data', 'rb').read()
open(OUT + 'phonemize-data.wasm', 'wb').write(pack(d)); os.unlink(OUT + 'piper_phonemize.data')
cfg['partSizes'] = sizes; cfg['dataSize'] = len(d)
json.dump(cfg, open(OUT + 'stem.json', 'w'), separators=(',', ':'))
lic = open(OUT + 'LICENTIES.txt').read().replace('Opgesplitst in stem.onnx.part* zodat de bestanden klein genoeg zijn; de app plakt ze weer aan elkaar.',
  'Opgesplitst in delen en verpakt als WebAssembly-datamodules (stem0.wasm, stem1.wasm, ...; phonemize-data.wasm\n  bevat piper_phonemize.data) zodat ze geserveerd kunnen worden; de app pakt ze uit en plakt ze aan elkaar.')
open(OUT + 'LICENTIES.txt', 'w').write(lic)
print(sizes, len(d))
