"""Assemble the two programs independently. Only the browser one is distributed standalone."""
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
ui=root/'ui'
def load(name): return (ui/name).read_text(encoding='utf-8')
for mode in ('browser','desktop'):
    page=load('index.tmpl')
    parts=dict(FRAMES="frame-src __OTHER_ORIGIN__;" if mode=='desktop' else '',CONNECT="https://api.ipquery.io" if mode=='browser' else "'self'",
               STYLE=load('style.css')+load('compare.css'),LOGO=load('logo.svg'),ICONS=load('icons.svg'),MAP=load('map.svg'),
               CODE='\n'.join(load(n+'.js') for n in [mode,'regions','reference','art','network','platform','reading','compare','app']))
    def fill(m):
        key=m[1]
        if key in parts: return parts[key]
        assert 'id="i-'+key+'"' in parts['ICONS'],key
        return '<svg class="icon" aria-hidden="true"><use href="#i-'+key+'"></use></svg>'
    result=re.sub('@@([A-Za-z0-9-]+)@@',fill,page)
    (ui/(mode+'.html')).write_text(result,encoding='utf-8')

# A separate real-browser document, served exclusively by the web listener.
probe = '<!doctype html><meta charset="utf-8"><title>Prism</title><script>\n"use strict";\n' + load('browser.js') + '\n' + load('probe.js') + '\n</script>'
(ui/'probe.html').write_text(probe,encoding='utf-8')
