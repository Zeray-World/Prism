"""Build local binaries and create an offline Notepad-compatible HTML downloader."""
from base64 import b64encode
from hashlib import sha256
from pathlib import Path
import json
import os
import subprocess
import sys
import zipfile

root=Path(__file__).resolve().parents[1]
os.chdir(root)
output=root/'dist'
targets=output/'targets'
targets.mkdir(exist_ok=True,parents=True)
subprocess.run([sys.executable,'scripts/build.py'],check=True)
subprocess.run(['go','test','./...'],check=True)
products=[]
for system,arch,name in [('windows','amd64','Windows-x64'),('linux','amd64','Linux-x64'),
                         ('darwin','arm64','macOS-AppleSilicon'),('darwin','amd64','macOS-Intel')]:
    binary=targets/(system+'-'+arch)
    subprocess.run(['go','build','-trimpath','-buildvcs=false','-ldflags=-s -w','-o',str(binary),'.'],
                   env={**os.environ,'CGO_ENABLED':'0','GOOS':system,'GOARCH':arch},check=True)
    archive=output/f'Prism-{name}.zip'
    with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        z.write(binary,'Prism.exe' if system=='windows' else 'Prism')
        z.write('README.md','README.txt')
        z.write('THIRD_PARTY.txt')
    products.append(archive)

source=output/'Prism-Source.zip'
paths=['.gitignore','go.mod','go.sum','README.md','THIRD_PARTY.txt']
with zipfile.ZipFile(source,'w',zipfile.ZIP_DEFLATED) as z:
    for path in [*map(Path,paths),*sorted(Path('.').glob('*.go')),*sorted(Path('scripts').glob('*.*')),*sorted(Path('ui').glob('*.*'))]:
        if path.suffix not in {'.html','.pyc'}:
            z.write(path,'Prism/'+str(path))

web=output/'Prism-Browser.html'
web.write_bytes(Path('ui/browser.html').read_bytes())
products.extend([web,source])
bundles=[
    ('win',products[0],'monitor','Windows x64 · 完整版','解压后双击 Prism.exe，右上角可查看桌面和网页两份地区评分。'),
    ('web',web,'globe','独立网页版','双击打开，只检测网页能看到的信息，只显示网页评分。'),
    ('src',source,'folder-key','项目源码','含桌面程序、网页、政策快照、测试和构建脚本。')
]
def icon(i):
    return f'<svg class="icon" aria-hidden="true"><use href="#i-{i}"></use></svg>'
manifest={}
payload=rows=''
for key,path,ico,title,note in bundles:
    data=path.read_bytes()
    manifest[key]=dict(file=path.name,size=len(data),hash=sha256(data).hexdigest())
    size=f'{len(data)/2**20:.2f} MB' if len(data)>=2**20 else f'{len(data)/1024:.0f} KB'
    rows+=f'<article>{icon(ico)}<div><h2>{title}</h2><p>{note}</p></div><button disabled data-key="{key}">{icon("download")}{size}</button></article>\n'
    encoded=b64encode(data).decode('ascii')
    lines='\n'.join(encoded[i:i+160] for i in range(0,len(encoded),160))
    payload+=f'<script id="data-{key}" type="application/octet-stream">\n{lines}\n</script>\n'
template=Path('scripts/downloader.tmpl').read_text(encoding='utf8')
for key,value in [('MANIFEST',json.dumps(manifest)),('LOGO',Path('ui/logo.svg').read_text(encoding='utf8')),
                  ('ICONS',Path('ui/icons.svg').read_text(encoding='utf8')),('ROWS',rows),('PAYLOAD',payload)]:
    template=template.replace('@@'+key+'@@',value)
for suffix in ['html','txt']:
    product=output/f'Prism-Downloader.{suffix}'
    product.write_bytes(template.encode('utf8'))
    products.append(product)
(output/'SHA256SUMS.txt').write_text(''.join(f'{sha256(p.read_bytes()).hexdigest()}  {p.name}\n' for p in products))
for p in products:
    print(p.name,p.stat().st_size)
