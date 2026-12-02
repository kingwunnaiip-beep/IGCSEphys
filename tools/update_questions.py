from pathlib import Path
import json
p=Path(__file__).resolve().parent.parent
data=p/'data'/'content'
output=p/'src'
for source,global_name in [
    ('questions','PHYSICS_QUESTIONS'),
    ('p4_past','PHYSICS_THEORY_PAST'),
    ('p6_past','PHYSICS_PAPER6_PAST'),
    ('chapters','PHYSICS_CHAPTERS'),
]:
 payload=json.loads((data/(source+'.json')).read_text(encoding='utf-8'))
 (output/(source+'.js')).write_text('window.'+global_name+' = '+json.dumps(payload,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
 print(source,len(payload),'loaded')
print('Rebuild the standalone HTML with: python tools/build_standalone.py')
