"""Optional downloadable edition. Compress by route groups and unpack on demand."""
import base64,gzip,json,re,glob,os,pathlib,collections
os.chdir('dist')
def read(f):return open(f,encoding='utf8').read()
def pack(v):return base64.b64encode(gzip.compress(json.dumps(v,ensure_ascii=False,separators=(',',':')).encode(),compresslevel=5,mtime=0)).decode()
def font(m):return 'url(data:font/'+m[2]+';base64,'+base64.b64encode(open(m[1][1:],'rb').read()).decode()+')'
css=re.sub(r'url\((/assets/[^()]+\.(woff2?))\)',font,read(glob.glob('assets/*.css')[0]))
code=read(glob.glob('assets/*.js')[0])
groups=collections.defaultdict(dict);loc={};manifest={};blobs={}
for f in glob.glob('**/index.html',recursive=True)+['404.html']:
 route='/'+f.removesuffix('index.html')
 key=route.strip('/').split('/')[0]
 s=read(f)
 if key=='person':key='p-'+route.split('/')[2].split('-')[0]
 if key=='district':key='d-'+route.split('/')[2][:4]
 if key=='movement':key=route
 manifest[route]=key
 groups[key][route]=[re.search(r'<title>(.*?)</title>',s)[1],re.search(r'<body[^>]*>(.*)</body>',s,re.S)[1]]
for k,v in groups.items():blobs[k]=pack(v)
for f in ['lookup.json','overview.json']+glob.glob('maps/*.json'):blobs[f]=pack(json.loads(read(f)))
for f in glob.glob('loc/*.svg'):
 s=read(f)
 marker=s[s.rindex('<circle'):]
 loc['/'+f]=marker
blobs['loc']=pack([s[:s.rindex('<circle')],loc])
script="""
const unpack=async key=>{
 const chars=atob(blobs[key]),b=Uint8Array.from(chars,c=>c.charCodeAt(0));
 return JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text())
}
window.ATLAS_DATA=name=>unpack(name+'.json');
const current=()=>location.hash.slice(1).split('?')[0]||'/';
const route=manifest[current()]===undefined?'/404.html':current();
window.addEventListener('hashchange',()=>location.reload());
document.addEventListener('click',e=>{
 const a=e.target.closest('a');if(!a)return;
 const url=a.getAttribute('href');
 if(url?.startsWith('/')){e.preventDefault();location.hash=url}
 else if(url?.startsWith('#')){e.preventDefault();document.getElementById(url.slice(1))?.focus()}
},true);
(async()=>{
 const [title,markup]=(await unpack(manifest[route]))[route]
 document.title=title
 if(route.startsWith('/district/'))document.body.className='district';
 let html=markup
 if(html.includes('/loc/')){
 const [base,loc]=await unpack('loc')
 html=html.replace(/src="(\\/loc\\/[^"]+)"/g,(_,src)=>'src="data:image/svg+xml;base64,'+btoa(base+loc[src])+'"')
 }
 document.body.innerHTML=html
 await (async()=>{CODEHERE})();
})().catch(err=>{document.body.innerText=err.message})
"""
s='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Freedom Martyrs Atlas</title><style>'+css+'</style></head><body><p>Freedom Martyrs Atlas · 1857–1947</p><script>"use strict";const manifest='+json.dumps(manifest)+',blobs='+json.dumps(blobs)+';\n'+script.replace('CODEHERE',code.replace('</script','<\\/script'))+'</script></body></html>'
open('../../Freedom-Martyrs-Atlas.html','w').write(s)
