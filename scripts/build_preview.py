"""Build a self-contained offline HTML preview of the exact website."""
from pathlib import Path
import base64, json, re, mimetypes, sys
root = Path(__file__).resolve().parent.parent
target = Path(sys.argv[1]) if len(sys.argv)>1 else root.parent/'PRU_Visual_Preview_v1.5.html'
def uri(relative):
    p=root/relative
    mime=mimetypes.guess_type(p.name)[0] or 'application/octet-stream'
    return 'data:'+mime+';base64,'+base64.b64encode(p.read_bytes()).decode('ascii')
html=(root/'index.html').read_text()
css=(root/'style.css').read_text()
css=re.sub(r"url\('([^']+)'\)", lambda m: "url('"+uri(m.group(1))+"')",css)
html=re.sub(r'<link rel="stylesheet" href="style.css[^"]*">',lambda _: '<style>\n'+css+'\n</style>',html)
html=re.sub(r'src="(assets/(?:images|badges|lifelines)/[^"]+)"',lambda m:'src="'+uri(m.group(1))+'"',html)
bank=json.loads((root/'questions.json').read_text())
badges={tier:uri('assets/badges/badge-'+tier.lower()+'.png') for tier in ['Bronze','Silver','Gold','Platinum','Diamond']}
data='<script>window.__PRU_QUESTIONS__='+json.dumps(bank,ensure_ascii=False).replace('</','<\\/')+';window.__PRU_BADGES__='+json.dumps(badges)+';</script>\n'
html=html.replace('<script src="engine.js?v=1.5" defer></script>',data+'<script>\n'+(root/'engine.js').read_text()+'\n</script>')
html=html.replace('<script src="assets/qr.js" defer></script>','<script>\n'+(root/'assets/qr.js').read_text()+'\n</script>')
html=html.replace('<script src="game.js?v=1.5" defer></script>','<script>\n'+(root/'game.js').read_text()+'\n</script>')
html=html.replace('<script src="music.js?v=1.4.2" defer></script>','<script>\n'+(root/'music.js').read_text()+'\n</script>')
html=re.sub(r'data-track="(assets/audio/[^"]+)"',lambda m:'data-track="'+uri(m.group(1))+'"',html)
target.write_text(html)
print(target,target.stat().st_size)
