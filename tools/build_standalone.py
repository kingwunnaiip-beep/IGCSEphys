"""Produce a self-contained HTML bundle in one pass per asset type.

Important: re.sub callbacks avoid repeated full-string .replace over hundreds
of embedded Paper 4 subquestion screenshot paths.
"""
from pathlib import Path
import base64,re
p=Path(__file__).resolve().parent.parent
src=p/'src'
s=(p/'index.html').read_text(encoding='utf-8')
s=s.replace('<link rel="stylesheet" href="src/styles.css">','<style>\n'+(src/'styles.css').read_text(encoding='utf-8')+'\n</style>')
for name in ('teacher-logo.png','teacher-watermark.webp'):
    mime='image/webp' if name.endswith('.webp') else 'image/png'
    content=base64.b64encode((p/'assets'/name).read_bytes()).decode('ascii')
    s=s.replace(f'src="assets/{name}"',f'src="data:{mime};base64,{content}"')
cache={}
def inline_asset(path,mime):
    key=(path,mime)
    if key not in cache:
        file=p/path
        if not file.is_file():raise FileNotFoundError(path)
        cache[key]=f'data:{mime};base64,'+base64.b64encode(file.read_bytes()).decode('ascii')
    return cache[key]
webp_pattern=re.compile(r'assets/[A-Za-z0-9_-]+/[A-Za-z0-9_.-]+\.webp')
pdf_pattern=re.compile(r'assets/(?:[A-Za-z0-9_-]+/)+[A-Za-z0-9_.-]+\.pdf')
for name in ('questions','p4_past','p6_past','chapters','sources','source_pages','explanation_diagrams','app'):
    code=(src/(name+'.js')).read_text(encoding='utf-8')
    if name in ('questions','p4_past','p6_past'):
        code=webp_pattern.sub(lambda m:inline_asset(m.group(),'image/webp'),code)
    if name=='sources':
        code=pdf_pattern.sub(lambda m:inline_asset(m.group(),'application/pdf'),code)
    s=s.replace(f'<script src="src/{name}.js"></script>','<script>\n'+code+'\n</script>')
out=p/'dist'/'IGCSE_Physics_0625_Offline.html'
out.parent.mkdir(parents=True,exist_ok=True)
out.write_text(s,encoding='utf-8')
print('Standalone HTML created:',out,round(out.stat().st_size/1e6,1),'MB; assets:',len(cache))
