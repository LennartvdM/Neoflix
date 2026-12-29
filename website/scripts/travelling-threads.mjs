/** travelling-threads.mjs <folder>: which hospitals and which subjects run through which pages, as one picture (threads.png). The hospitals are counted; the subjects are those of travelling/threads.js. */
import fs from 'node:fs'; import {createRequire} from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import {MORE} from '../wider/content/more.js'; import {PLACES} from '../wider/content/places.js'; import {ORDER} from '../travelling/site.js'; import {THREADS} from '../travelling/threads.js';
const S = process.argv[2] || '.'; const strs=(o,a=[])=>{if(typeof o==='string')a.push(o);else if(o&&typeof o==='object')for(const v of Object.values(o))strs(v,a);return a;};
const U={Leiden:/Leiden/,Vienna:/Vienna/,Philadelphia:/Philadelphia/,Melbourne:/Melbourne/};
const T=Object.fromEntries(THREADS.filter((t)=>t.unit==null).map((t)=>{const m={}; for(const {page,part} of t.stops)(m[page]??=[]).push(MORE[page].findIndex((x)=>x.name===part)); return [t.name,m];}));
const rows=[...Object.entries(U).map(([k,r])=>({k,unit:1,has:(p,i)=>r.test(strs(MORE[p][i]).join(' '))})),...Object.entries(T).map(([k,m])=>{for(const[p,l]of Object.entries(m))for(const i of l)if(!MORE[p]?.[i])throw new Error(k+p+i);return{k,has:(p,i)=>(m[p]||[]).includes(i)}})];
const X=230,W=54,Y=210,H=46; const col={Leiden:'#3a4ed6',Vienna:'#1f8f94',Philadelphia:'#7a6bc8',Melbourne:'#4a93b8'};
let g='';
ORDER.forEach((p,c)=>{const x=X+c*W; g+=`<rect x="${x+4}" y="${Y-8}" width="${W-8}" height="${rows.length*H+36}" rx="10" fill="#fff"/><text transform="translate(${x+W/2+4} ${Y-20}) rotate(-48)" font-size="15" fill="#1c1c6e">${PLACES[p].title}</text>`;});
rows.forEach((r,n)=>{const y=Y+n*H+18+(n>3?20:0); const cs=ORDER.map((p,c)=>[c,(MORE[p]||[]).filter((_,i)=>r.has(p,i)).length]).filter(([,k])=>k); const x=(c)=>X+c*W+W/2; const color=col[r.k]||'#5b6b8f';
 g+=`<text x="${X-60}" y="${y+5}" text-anchor="end" font-size="17" font-weight="600" fill="${color}">${r.k}</text><text x="${X-20}" y="${y+5}" text-anchor="end" font-size="14" fill="#5b6484">${cs.length}</text><path d="M${x(cs[0][0])} ${y} H${x(cs.at(-1)[0])}" stroke="${color}" stroke-width="3" opacity=".35"/>`;
 for(const[c,k]of cs)g+=`<circle cx="${x(c)}" cy="${y}" r="${5+2.1*Math.sqrt(k)*1.6}" fill="${color}"/>`; console.log(r.k,cs.length,'pages',cs.reduce((a,b)=>a+b[1],0),'sections');});
const w=X+21*W+150,h=Y+rows.length*H+70;
fs.writeFileSync(S+'/loom.html',`<body style="margin:0;background:#edf1fb;font-family:Inter,sans-serif"><svg width="${w}" height="${h}">${g}</svg>`);
const b=await chromium.launch(); const q=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:2}); await q.goto('file://'+S+'/loom.html'); await q.screenshot({path:S+'/threads.png'}); 
await b.close();
