from pathlib import Path
import json,csv,re,base64,zipfile,xml.etree.ElementTree as ET
import ast
from html.parser import HTMLParser
root=Path(__file__).resolve().parent.parent
name='Codex使用说明白皮书'
def read(n):return (root/n).read_text(encoding='utf-8-sig')
def rows(n):return list(csv.DictReader(read('practice/'+n).splitlines()))
html=read('index.html')
assert html==read(name+'.html')
book=json.loads(read('book.json'))
manifest=json.loads(read('manifest.json'))
md=read(name+'.md')
assert len(book['chapters'])==manifest['chapters']==20
assert manifest['coverIcon']=='assets/brand.svg'
icon=(root/manifest['coverIcon']).read_bytes()
assert base64.b64encode(icon).decode() in html and 'assets/brand.svg' in md
assert manifest['figures']==20 and manifest['prompts']==html.count('class="prompt"')
assert '<!--FIG-->' not in html+md and '/Users/' not in html+md
assert not re.search(r'(?:src|href)="(?:file:|assets/|practice/)',html)
class Parser(HTMLParser):
 def __init__(self):
  super().__init__();self.ids=set();self.local=[];self.downloads=[];self.urls=set()
 def handle_starttag(self,tag,attrs):
  kv=dict(attrs)
  if 'id' in kv:
   assert kv['id'] not in self.ids
   self.ids.add(kv['id'])
  if tag!='a':return
  u=kv.get('href','')
  if u.startswith('#'):self.local.append(u[1:])
  if u.startswith('https://'):self.urls.add(u)
  if 'download' in kv:
   f=kv['download']
   p=root/'可编辑稿与配图.zip' if f.endswith('.zip') else root/'practice'/f
   assert base64.b64decode(u.split(',',1)[1],validate=True)==p.read_bytes()
   self.downloads.append(f)
parser=Parser();parser.feed(html)
assert not set(parser.local)-parser.ids
assert len(set(parser.downloads))==5
assert parser.urls==set(json.loads(read('sources.json'))['urls'])
for i,c in enumerate(book['chapters'],1):
 s=read('chapters/'+c['file'])
 assert s.count('<!--FIG-->')==1 and s.count('## 官方参考')==1 and '```text' in s
 assert c['title'] in html and c['title'] in md and 'task-'+str(i) in parser.ids
 ET.parse(root/f'assets/guide-{i:02}.svg')
for path in re.findall(r'\]\(((?:assets|practice)/[^)]+)\)',md):assert (root/path).is_file(),path
with zipfile.ZipFile(root/'可编辑稿与配图.zip') as z:
 assert z.testzip() is None and len(z.namelist())==26
 assert all(z.read(n)==(root/n).read_bytes() for n in z.namelist())
page=read('practice/06-活动页.html')
assert 'width:680px;padding:24px' in page and 'width=device-width' in page and '<script' not in page
assert 680+24*2-360==368
events=rows('07-预约变更.csv')
latest={}
for r in events:
 k=r['预约号']
 if k not in latest or int(r['序号'])>int(latest[k]['序号']):latest[k]=r
keep={k:v for k,v in latest.items() if v['状态']=='确认'}
assert len(events)==8 and len(latest)==5 and sorted(keep)==['A02','A03','A04','A05']
assert [k for k,v in keep.items() if not v['件数']]==['A04']
assert [sum(int(r['件数']) for r in keep.values() if r['件数'] and r['物件']==t) for t in ['台灯','小风扇']]==[2,1]
src=read('practice/08-运费规则.py')
fn=ast.parse(src).body[0]
assert fn.name=='shipping_fee' and 'if subtotal > 80:' in src and 'return 6' in src
assert manifest['prompts']==len(re.findall(r'^\x60{3}text$',md,re.M))
assert html.count('class="prompt example"')==4
print('验证通过。20 篇图解、',manifest['prompts'],'段指令、',len(parser.urls),'个来源、',len(parser.downloads),'个下载入口，三组练习均符合预期。')
