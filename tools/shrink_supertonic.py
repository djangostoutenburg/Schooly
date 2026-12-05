"""Verkleint de Supertonic 3-modellen (± 400 MB -> ± 127 MB) voor gebruik in de browser.
Gebruik: python3 tools/shrink_supertonic.py <map met originele onnx-bestanden> <uitvoermap>
Nodig: pip install onnx onnxruntime
  - duration_predictor, text_encoder, vector_estimator: 8-bit gewichten (dynamische kwantisatie)
  - vocoder: alleen opslag als 16-bit met een Cast terug naar 32-bit; rekenen blijft 32-bit.
    (8-bit kwantisatie van de vocoder maakt de stem onverstaanbaar.)
Controleer daarna altijd met een spraakherkenner of de zinnen nog goed verstaanbaar zijn."""
import os, sys
import numpy as np, onnx
from onnx import numpy_helper, helper, TensorProto
from onnxruntime.quantization import quantize_dynamic, QuantType
SRC, OUT = sys.argv[1:3]
os.makedirs(OUT, exist_ok=True)
for n in ['duration_predictor', 'text_encoder', 'vector_estimator']:
    quantize_dynamic(os.path.join(SRC, n + '.onnx'), os.path.join(OUT, n + '.onnx'), weight_type=QuantType.QUInt8)
m = onnx.load(os.path.join(SRC, 'vocoder.onnx')); g = m.graph; halves, casts = [], []
for init in list(g.initializer):
    if init.data_type == TensorProto.FLOAT and np.prod(init.dims) >= 256:
        a = numpy_helper.to_array(init).astype(np.float16)
        g.initializer.remove(init); halves.append(numpy_helper.from_array(a, init.name + '__h'))
        casts.append(helper.make_node('Cast', [init.name + '__h'], [init.name], to=TensorProto.FLOAT, name='cast_%d' % len(casts)))
g.initializer.extend(halves)
for c in reversed(casts): g.node.insert(0, c)
onnx.save(m, os.path.join(OUT, 'vocoder.onnx'))
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(os.path.join(OUT, f)) // 1e6, 'MB')
