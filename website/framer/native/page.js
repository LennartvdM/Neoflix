// page.js — the program that built "Does it work?" in the native project (README.md). It runs in Framer's `exec`, with `api`, `fetch` and DATA (the address of data.json) at hand.
const { tree } = api;
const d = await (await fetch(DATA)).json();
const C = { brand:'csZHXnz4M', soft:'w6q1aRwuI', card:'cm3j_s4fO', ground:'wDYbr1EJZ', page:'AUdAH0iuU', rule:'YUw5kghtZ', edge:'OIkqU_rKa', doctor:'jPfJoTuWW', nurse:'dzh5_n1tN', marker:'ojdEQ5qAG' };
const T = k => tree.token(C[k]);
const ST = { title:'h5g0j26Ed', h2:'F16gdPKxk', h3:'PypoNS3sj', text:'W8oNuO1j4', small:'DIYdmPZmA', source:'oxir701LI', label:'FbT5iY0BF', button:'OE8oRMsAE' };
const D = 'CqsNxTthI';
if (PART === 1) for (const c of (await tree.serialize(D, { depth:1 })).children || []) tree.remove(c.id);
let u = 0; const id = p => p + '_' + PART + '_' + u++;
const full = h => h.replace(/&amp;/g, '&').replace(/^\//, 'https://neoflix.care/');
const un = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const runs = (parent, html) => { for (const bit of html.split(/(<a href="[^"]*">.*?<\/a>)/).filter(Boolean)) { const l = bit.match(/^<a href="([^"]*)">(.*?)<\/a>$/); tree.insert('TextRun', id('r'), { parent, text:un(l ? l[2] : bit), ...(l ? { link:{ href:full(l[1]) } } : {}) }); } };
const rich = (parent, name, html, style, more = {}) => {
  const n = tree.insert('RichTextNode', id('t'), { parent, name, textStylePreset:ST[style], width:'1fr', height:'auto', ...more });
  for (const m of html.matchAll(/<ul>(.*?)<\/ul>|<p>(.*?)<\/p>/gs)) {
    if (m[1] !== undefined) { const l = tree.insert('TextBulletList', id('l'), { parent:n.id }); for (const li of m[1].matchAll(/<li>(?:<p>)?(.*?)(?:<\/p>)?<\/li>/gs)) { const it = tree.insert('TextListItem', id('i'), { parent:l.id }); const b = tree.insert('TextBlock', id('b'), { parent:it.id, tag:'p' }); runs(b.id, li[1]); } }
    else { const b = tree.insert('TextBlock', id('b'), { parent:n.id, tag:'p' }); runs(b.id, m[2]); }
  }
  tree.remove(`v:${n.id}:n0`);
  return n;
};
const text = (parent, t, style, more = {}) => tree.insert('RichTextNode', id('t'), { parent, name:t.slice(0, 30), text:t, textStylePreset:ST[style], width:'1fr', height:'auto', ...more });
const stack = (nid, parent, name, more = {}) => tree.insert('FrameNode', nid, { parent, name, width:'1fr', height:'auto', layout:'stack', stackDirection:'vertical', stackAlignment:'start', gap:'16px', ...more });
const side = (which, w = '1px') => Object.fromEntries(['Left', 'Top', 'Right', 'Bottom'].map(k => ['border' + k, k === which ? w : '0px']));
const spring = { type:'spring', duration:'0.4s', bounce:0.2, delay:'0s' };
const shown = (delay = 0) => ({ trigger:'onInView', threshold:0.4, replay:false, enter:{ opacity:0, x:0, y:10, scale:1, transition:{ type:'tween', ease:[0.22, 0.8, 0.3, 1], duration:'0.5s', delay:delay + 's' } } });

if (PART === 1) {
tree.patch(D, { layout:'stack', stackDirection:'horizontal', stackAlignment:'start', width:'1440px', height:'auto', fill:T('ground') });
stack('main', D, 'Text', { htmlTag:'main', padding:'34px 92px 140px 48px', gap:'120px', fill:T('page'), radius:'0px 22px 22px 0px' });
stack('top', 'main', 'Title and answer', { gap:'36px' });
rich('top', 'Where you are', '<p><a href="https://neoflix.care/questions">Contents</a> › On film</p>', 'source');
text('top', 'Does it work?', 'title', { textEffect:{ trigger:'onMount', tokenization:'word', delay:'0.1s', replay:false, style:{ opacity:0, y:'8px', blur:'8px', transition:{ type:'tween', ease:[0.22, 0.8, 0.3, 1], duration:'0.5s', delay:'0.06s' } } } });
stack('answer', 'top', 'Answer', { stackDirection:'horizontal', gap:'56px' });
rich('answer', 'The answer', d.page.answer, 'text');
stack('aside', 'answer', 'Beside it', { width:'222px', gap:'8px', padding:'2px 0px 2px 20px', ...side('Left'), borderStyle:'solid', borderColor:T('edge') });
text('aside', 'What we don’t know', 'source', { textColor:T('brand') });
rich('aside', 'Unknown', d.page.unknown, 'source');
text('aside', 'Where this is from', 'source', { textColor:T('brand') });
rich('aside', 'Sources', d.page.sources, 'source');
text('aside', 'The wording is ours, not the researchers’.', 'source');
stack('s1', 'main', 'What we know so far', { gap:'24px', htmlTag:'section' });
text('s1', d.parts[0].name, 'h2');
tree.insert('FrameNode', 'track', { parent:'s1', name:'Seven screens to scroll through', width:'1fr', height:'2920px', layout:'stack', stackDirection:'vertical', stackAlignment:'center', overflow:'visible' });
for (let n = 0; n < 7; n++) tree.insert('FrameNode', 'mark' + n, { parent:'track', name:'Stop ' + (n + 1), position:'absolute', left:'0px', top:(n * 405) + 'px', width:'20px', height:'405px', elementId:'stop-' + (n + 1), scrollTargetEnabled:true });
tree.insert('ComponentInstanceNode', 'walki', { parent:'track', name:'The scrollytell', component:'HdxNRZ_le', position:'sticky', positionStickyTop:'170px', width:'980px', height:'490px' });
rich('s1', 'From', '<p>' + d.parts[0].from + '</p>', 'source', { maxWidth:'680px' });
stack('col', D, 'Beside the text', { htmlTag:'aside', width:'320px', height:'100vh', position:'sticky', positionStickyTop:'0px', gap:'0px' });
tree.insert('FrameNode', 'colfilm', { parent:'col', name:'The film', width:'1fr', height:'320px', fill:'data:framer/asset-reference,Dxh7w3FhSY0WPYAKIUwHRLJ2IaA.webp?originalFilename=VTO6Xyvlza9jqPwCQ1ABgHYdi1k.webp&width=640&height=412', altText:'A still from the film: gloved hands at work, seen by whoever is working', link:{ href:'/' } });
stack('colt', 'col', 'Where to go', { padding:'18px 20px', gap:'18px' });
tree.insert('FrameNode', 'colp', { parent:'colt', name:'Back to the film', width:'auto', height:'auto', padding:'9px 14px', radius:'18px', fill:'rgb(196, 212, 240)', layout:'stack', stackDirection:'horizontal', stackAlignment:'center', link:{ href:'/' }, hoverEffect:{ scale:1.03, transition:spring } });
text('colp', 'Back to the film', 'button', { width:'auto' });
for (const [l, t, h] of [['Before', d.page.previousTitle, d.page.previous], ['Next', d.page.nextTitle, d.page.next]]) { stack('n' + l, 'colt', l, { gap:'4px', link:{ href:'https://neoflix.care/questions/' + h }, padding:'14px 0px 0px 0px', ...side('Top'), borderStyle:'solid', borderColor:T('edge') }); text('n' + l, l, 'label'); text('n' + l, t, 'h3', { tag:'p' }); }
return 'part 1';
}

if (PART === 2) {
// what the studies found: every dot and line is a layer
const main = MAIN;
stack('s2', main, 'What the studies found', { gap:'24px', htmlTag:'section' });
text('s2', d.parts[1].name, 'h2');
stack('chart', 's2', 'Studies', { fill:T('card'), radius:'20px', padding:'30px 32px 34px 32px', gap:'14px', boxShadows:['0px 10px 30px 0px rgba(20, 20, 58, 0.05)'] });
const dot = (parent, nid, filled, more = {}) => tree.insert('FrameNode', nid, { parent, name:filled ? 'After' : 'Before', width:'11px', height:'11px', radius:'50%', fill:T(filled ? 'doctor' : 'card'), borderWidth:'2px', borderStyle:'solid', borderColor:T('doctor'), ...more });
stack('key', 'chart', 'Key', { stackDirection:'horizontal', stackAlignment:'center', gap:'8px' });
dot('key', 'kb', false); text('key', 'before', 'source', { width:'auto' }); dot('key', 'ka', true); text('key', 'after', 'source', { width:'auto' }); text('key', 'in percent, from 0 to 100', 'source', { width:'auto' });
const row = (nid, r, parent = 'chart') => { stack(nid, parent, r.what, { stackDirection:'horizontal', gap:'28px', stackAlignment:'start' }); stack(nid + 'w', nid, 'What', { width:'196px', gap:'0px' }); text(nid + 'w', r.what, 'small', { textColor:T('brand') }); text(nid + 'w', r.where, 'source'); };
d.groups.forEach((g, gi) => {
  text('chart', g.name, 'h3', gi ? { } : {});
  g.rows.forEach((r, i) => {
    const n = `g${gi}r${i}`; row(n, r);
    if (r.at) {
      const [a, b] = r.at, op = r.faint ? 0.5 : 1;
      tree.insert('FrameNode', n + 't', { parent:n, name:`From ${a} to ${b} percent`, width:'1fr', height:'44px', opacity:op });
      tree.insert('FrameNode', n + 'l', { parent:n + 't', name:'0 to 100', position:'absolute', left:'0px', right:'0px', top:'31px', height:'1px', fill:T('rule') });
      tree.insert('FrameNode', n + 'c', { parent:n + 't', name:'The change', position:'absolute', centerAnchorX:`${(a + b) / 2}%`, top:'30px', width:`${b - a}%`, height:'3px', radius:'2px', fill:T('doctor'), appearEffect:{ trigger:'onInView', threshold:0.6, replay:false, enter:{ opacity:0, scale:0.4, transition:{ type:'spring', duration:'0.7s', bounce:0.1, delay:(0.1 + i * 0.08) + 's' } } } });
      dot(n + 't', n + 'a', false, { position:'absolute', centerAnchorX:a + '%', top:'26px' });
      dot(n + 't', n + 'b', true, { position:'absolute', centerAnchorX:b + '%', top:'26px', appearEffect:{ trigger:'onInView', threshold:0.6, replay:false, enter:{ opacity:0, x:-(b - a) * 4, scale:1, transition:{ type:'spring', duration:'0.7s', bounce:0.1, delay:(0.1 + i * 0.08) + 's' } } } });
      tree.insert('RichTextNode', n + 'na', { parent:n + 't', name:String(a), text:String(a), position:'absolute', centerAnchorX:a + '%', top:'3px', width:'auto', height:'auto', textStylePreset:ST.small });
      tree.insert('RichTextNode', n + 'nb', { parent:n + 't', name:String(b), text:String(b), position:'absolute', centerAnchorX:b + '%', top:'3px', width:'auto', height:'auto', textStylePreset:ST.button });
    } else text(n, r.says, 'h3', { tag:'p' });
    text(n, r.but || ' ', 'source', { width:'196px' });
  });
  tree.insert('FrameNode', 'line' + gi, { parent:'chart', name:'Line', width:'1fr', height:'1px', fill:T('rule') });
});
text('chart', 'Eight more, without a percentage', 'h3');
const SIGN = { up:['better', '#1f9298', '#fff', 'M8 12.4 V4 M4.2 7.6 L8 3.8 L11.8 7.6'], same:['no better', '#e4ebfb', '#454a6c', 'M4 6.2 H12 M4 9.8 H12'], down:['worse', '#1c1c6e', '#fff', 'M8 3.6 V12 M4.2 8.4 L8 12.2 L11.8 8.4'], open:['not known', '#e4ebfb', '#454a6c', 'M5.8 6 q0.3 -2.4 2.4 -2.4 q2.2 0 2.2 2 q0 1.5 -2.3 2.5 v0.7 M8.05 12 v0.1'] };
const sign = (parent, k) => tree.insert('SVGNode', id('sign'), { parent, name:SIGN[k][0], width:'18px', height:'18px', intrinsicWidth:16, intrinsicHeight:16, svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect x="0.8" y="0.8" width="14.4" height="14.4" rx="4.4" fill="${SIGN[k][1]}"/><path d="${SIGN[k][3]}" fill="none" stroke="${SIGN[k][2]}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>` });
stack('key2', 'chart', 'Key', { stackDirection:'horizontal', stackAlignment:'center', gap:'8px' });
for (const k of Object.keys(SIGN)) { sign('key2', k); text('key2', SIGN[k][0], 'source', { width:'auto' }); }
d.others.forEach((r, i) => {
  const n = 'o' + i; row(n, r); stack(n + 'x', n, 'What came out', { gap:'8px', padding:'2px 0px 0px 0px' });
  r.out.forEach(([k, t], j) => { stack(n + 'x' + j, n + 'x', t, { stackDirection:'horizontal', gap:'10px', stackAlignment:'start' }); sign(n + 'x' + j, k); text(n + 'x' + j, t, 'small', { textColor:T('brand') }); });
  text(n, r.but, 'source', { width:'196px' });
});
rich('s2', 'From', '<p>' + d.parts[1].from + '</p>', 'source', { maxWidth:'680px' });
return 'part 2';
}

if (PART === 3) {
// two drawings as small components: point at one, and whoever is in it moves
const main = MAIN;
const draw = async (nid, name, layers) => {
  tree.insert('ComponentNode', nid, { name });
  const K = (await tree.serialize(nid, { depth:1 })).$variants[0].id;
  tree.patch(K, { name:'At rest', width:'440px', height:'424px', fill:null, overflow:'visible', transition:{ type:'spring', duration:'0.6s', bounce:0.3, delay:'0s' } });
  layers.forEach(([lname, parts], i) => tree.insert('SVGNode', nid + i, { parent:K, name:lname, position:'absolute', left:'0px', top:'0px', width:'440px', height:'424px', intrinsicWidth:220, intrinsicHeight:212, svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 212">' + parts.map(p => p.replace(/^<svg[^>]*>|<\/svg>$/g, '')).join('') + '</svg>' }));
  tree.createVariant(K, nid + 'h', { gesture:'hover' });
  layers.forEach(([, , o], i) => { if (o) tree.patch(nid + 'h' + nid + i, o); });
};
const a = d.figs.a.each, b = d.figs.b.each;
await draw('cal', 'Drawing: the same day every week', [['Calendar', a.slice(0, 24)], ['Nurse', a.slice(24), { left:'-6px', top:'-7px' }]]);
await draw('cam', 'Drawing: knowing you’re recorded', [['Camera and what it sees', b.slice(0, 8)], ['Nurse', [b[8]], { left:'-5px', top:'-3px' }], ['Doctor', [b[9]], { left:'-3px', top:'-6px' }], ['Colleague with a mug', [b[10]], { left:'8px', top:'-4px' }]]);
const both = (n, part, comp) => {
  stack('s' + n, main, part.name, { gap:'24px', htmlTag:'section' });
  text('s' + n, part.name, 'h2');
  stack('w' + n, 's' + n, 'Text and drawing', { stackDirection:'horizontal', stackAlignment:'center', gap:'64px' });
  rich('w' + n, 'Text', part.body, 'text');
  tree.insert('ComponentInstanceNode', 'd' + n, { parent:'w' + n, name:'Drawing', component:comp, width:'440px', height:'424px', appearEffect:shown(0) });
  rich('s' + n, 'From', '<p>' + part.from + '</p>', 'source', { maxWidth:'680px' });
};
const quote = (n, part) => {
  const q = part.body.match(/<blockquote><p>(.*?)<\/p><\/blockquote><p>(.*?)<\/p>/s);
  stack('s' + n, main, 'Quote', { gap:'14px', htmlTag:'section' });
  stack('q' + n, 's' + n, 'Word for word', { padding:'2px 0px 2px 20px', ...side('Left', '2px'), borderStyle:'solid', borderColor:T('edge') });
  text('q' + n, un(q[1]), 'h3', { tag:'p' });
  text('s' + n, un(q[2]), 'small');
  rich('s' + n, 'From', '<p>' + part.from + '</p>', 'source');
};
both(3, d.parts[2], 'cal'); quote(4, d.parts[3]); both(5, d.parts[4], 'cam'); quote(6, d.parts[5]);
return 'part 3';
}
