# -*- coding: utf-8 -*-
"""Збирає js/voice-data.js із записів Leda, що лежать у ../romchyk-racing.
   python3 tools/build.py"""
import json, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
src = open('../romchyk-racing/js/voice-data.js', encoding='utf-8').read()
data = json.JSONDecoder().raw_decode(src[src.index('root.voiceData = ') + 17:])[0]
new = json.load(open('../romchyk-racing/tools/voice/extra.json', encoding='utf-8'))
core = open('js/core.js', encoding='utf-8').read()
main = open('js/main.js', encoding='utf-8').read()
words = re.findall(r"\['([А-ЯІЇЄҐ]+)', '[^']+'(?:, '([^']+)')?\]", core[core.index('core.WORDS'):core.index('core.CARGO')])
keys = list('ОАМТНРСІКЛПЕВИДУГБЗФЙЧЬ') + [f'{i}!' for i in range(1, 11)] + [f'{i}?' for i in range(1, 10)] + [f'{i} плюс' for i in range(1, 10)] + [f'{i} мінус' for i in range(2, 11)] + [
    'Скільки буде', 'Молодець!', 'Супер!', 'Чудово!', 'Так тримати!', 'Руш!'] + [k or w[0] + w[1:].lower() + '!' for w, k in words]
keys += re.findall(r"'([А-ЯІЇЄҐ][^']*(?:!|\?|\.\.\.))'", main)
out, miss = {}, []
for k in dict.fromkeys(keys):
    if k in data: out[k] = data[k]
    elif k in new: out[k] = new[k]
    else: miss.append(k)
if miss: print('ще не начитано:', ' | '.join(miss))
open('js/voice-data.js', 'w', encoding='utf-8').write(
    '// Згенеровано tools/build.py: записи голосу Leda.\n(function (root) {\n  root.voiceData = '
    + json.dumps(out, ensure_ascii=False, separators=(',', ':'))
    + ";\n  if (typeof module !== 'undefined' && module.exports) module.exports = root.voiceData;\n"
      "})(typeof window !== 'undefined' ? (window.RG = window.RG || {}) : {});\n")
print('фраз', len(out), 'КБ', os.path.getsize('js/voice-data.js') // 1024)
