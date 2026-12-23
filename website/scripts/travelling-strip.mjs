/**
 * travelling-strip.mjs — a strip of pictures out of the film, to look at what you made.
 *
 *   bash build.sh && OUT=<directory> node website/scripts/travelling-strip.mjs <name> <n> <from> <step> <count> [back]
 *
 * The story's step n (0 the first … 11), arrived at from the one before (or,
 * with `back`, from the one after); `count` pictures, `step` film seconds
 * apart, from second `from` after setting off. Lands in <directory>/<name>.png,
 * three in a row. BIG=1: one by one at full size, in <directory>/cap/.
 * Only what is photographed is drawn, so a late second costs no more.
 */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = process.env.OUT || '/tmp/film-strip';
fs.mkdirSync(`${HERE}/cap`, { recursive: true });
const D=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../dist'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.mp4':'video/mp4','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let f=path.join(D,decodeURIComponent(q.url.split('?')[0]));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f))return r.writeHead(404).end();const ct=T[path.extname(f)]||'application/octet-stream',n=fs.statSync(f).size,g=/bytes=(\d+)-(\d*)/.exec(q.headers.range||'');if(g){const a=+g[1],b=g[2]?+g[2]:n-1;r.writeHead(206,{'content-type':ct,'accept-ranges':'bytes','content-range':`bytes ${a}-${b}/${n}`,'content-length':b-a+1});return fs.createReadStream(f,{start:a,end:b}).pipe(r)}r.writeHead(200,{'content-type':ct,'accept-ranges':'bytes','content-length':n});fs.createReadStream(f).pipe(r)});
srv.listen(0,async()=>{const [out,n,from,step,count,how]=process.argv.slice(2);const big=process.env.BIG;
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:big?1:0.45});p.setDefaultTimeout(90000);p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log('LOG',m.text().slice(0,300)));
await p.addInitScript(()=>{window.__draw=true;for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const f=WebGL2RenderingContext.prototype[k];WebGL2RenderingContext.prototype[k]=function(...a){if(window.__draw)return f.apply(this,a)}}
let v=0,due=[],id=1;const raf=requestAnimationFrame.bind(window);window.__until=1e9;const beat=()=>{raf(beat);for(let i=0;i<(window.__draw?1:60);i++){if(v>=window.__until)return;v=Math.min(v+28,window.__until);window.__v=v;window.__draw=window.__until>1e8||(v>=window.__until-170&&window.__shoot);const all=due;due=[];all.forEach(([,f])=>f(v))}};raf(beat);performance.now=()=>v;window.requestAnimationFrame=(f)=>{due.push([++id,f]);return id};window.cancelAnimationFrame=(n)=>{due=due.filter(([i])=>i!==n)}});
const to=async(ms,shoot)=>{await p.evaluate(([x,s])=>{window.__shoot=s;window.__draw=false;window.__until=window.__v+x},[ms,!!shoot]);await p.waitForFunction(()=>window.__v>=window.__until,null,{polling:30})};
await p.goto(`http://localhost:${srv.address().port}/travelling`);await p.waitForSelector('.trv-film.shown[data-plays]');await p.waitForTimeout(1500);
const N=+n;const goes=how==='back'?N+1:N;for(let i=1;i<=goes;i++){await p.keyboard.press('ArrowDown');if(i===N&&how!=='back')break;await to(16000)}
if(how==='back')await p.keyboard.press('ArrowUp');
await p.waitForTimeout(50);let was=0;for(let i=0;i<+count;i++){const at=(+from+i*step)*1000;await to(at-was,true);was=at;await p.waitForTimeout(900);await p.screenshot({path:`${HERE}/cap/${out}-${String(i).padStart(2,'0')}.png`})}
await b.close();srv.close();
if(!big)execFileSync('python3',['-c',`
from PIL import Image
import glob
f=sorted(glob.glob('${HERE}/cap/${out}-??.png'))[:${count}];o=Image.new('RGB',(648*3,405*((len(f)+2)//3)))
for i,x in enumerate(f): o.paste(Image.open(x).convert('RGB').resize((648,405)),(648*(i%3),405*(i//3)))
o.save('${HERE}/${out}.png')`])});
