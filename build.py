"""Gera um HTML autônomo. Python 3, sem dependências de terceiros."""
from pathlib import Path
import re
ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'src'
template = (SRC / 'index.template.html').read_text(encoding='utf-8')
def include(match):
    path = (SRC / match[1]).resolve()
    if not path.is_relative_to(SRC) or not path.is_file():
        raise ValueError(f'Inclusão inválida: {match[1]}')
    return path.read_text(encoding='utf-8')
html = re.sub(r'@@INCLUDE:([\w./-]+)@@', include, template)
if '@@INCLUDE:' in html:
    raise ValueError('Inclusão não resolvida')
(ROOT / 'Atlas_Vetorial_Projeto_v3.html').write_text(html, encoding='utf-8')
print('Gerado: Atlas_Vetorial_Projeto_v3.html')
