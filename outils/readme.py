#!/usr/bin/env python3
"""Recopie les versions de aide.js dans le README, entre les deux repères. À lancer après avoir ajouté une version :
python3 outils/readme.py"""
import json, pathlib, re, subprocess
R = pathlib.Path(__file__).resolve().parent.parent
src = (R / 'aide.js').read_text()
js = src[src.index('const VERSIONS=') + len('const VERSIONS='):src.index('const FAQ=')].strip().rstrip(';')
V = json.loads(subprocess.run(['node', '-e', f'console.log(JSON.stringify({js}))'], capture_output=True, text=True, check=True).stdout)
t = f'**Version actuelle : {V[0][0]}** ({V[0][1]})\n\n' + '\n'.join(f'### {n} : {titre}\n\n_{date}_\n\n' + '\n'.join(f'- {x}' for x in l) + '\n' for n, date, titre, l in V)
f = R / 'README.md'; s = f.read_text(); A, B = '<!-- versions -->', '<!-- /versions -->'
if A not in s: s = s.rstrip() + f'\n\n## Versions\n\n{A}\n{B}\n'
f.write_text(re.sub(re.escape(A) + '.*?' + re.escape(B), lambda m: f'{A}\n{t}{B}', s, flags=re.S))
