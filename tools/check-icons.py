#!/usr/bin/env python3
"""Slimzy gebruikt geen emoji: alle iconen komen uit js/icons.js (Ico / Pic).
Dit script zoekt emoji in de code en stopt met een fout als het er een vindt."""
import re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
EMOJI = re.compile('[\U0001F000-\U0001FAFF☀-➿⬀-⯿⏩-⏺⌚⌛️\U0001F1E6-\U0001F1FF]')
bad = []
for f in [ROOT / 'index.html', ROOT / 'manifest.json', *sorted((ROOT / 'js').glob('*.js'))]:
    if not f.exists() or 'vendor' in f.parts: continue
    for n, line in enumerate(f.read_text(encoding='utf-8').splitlines(), 1):
        for m in EMOJI.finditer(line):
            bad.append(f'{f.relative_to(ROOT)}:{n}: {m.group()!r}  {line.strip()[:90]}')
if bad:
    print('Emoji gevonden. Gebruik Ico.naam of Pic(\'woord\') uit js/icons.js:'); print('\n'.join(bad)); sys.exit(1)
print('Geen emoji gevonden.')
