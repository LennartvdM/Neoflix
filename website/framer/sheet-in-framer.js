// @step The pattern sheet, and what it hangs on
// Run inside the project (the connector's exec), after in-framer.js. __LOOK__: { LOOK, GROUPS, SPECIMENS }, from travelling/look.js and Board.jsx. It can be run again: a colour style that is there keeps its
// value (somebody may have changed it: that is what it is for), and the page on the canvas is made anew.
const { tree } = api;
const { LOOK, GROUPS, SPECIMENS } = __LOOK__;
const key = (name) => name.replace(/-(\w)/g, (_, c) => c.toUpperCase());
const did = { styles: [], wrong: [], refs: 0, bound: 0 };
const tries = (what, f) => { try { return f(); } catch (e) { did.wrong.push([what, String(e.message).slice(0, 200)]); return null; } };

// 1. Colour styles, by the names of the list.
const were = { Ink: 'Text', 'Ink soft': 'Small text', Brand: 'Headings', Accent: 'Links', Teal: 'Labels' };
for (const n of tree.getNodesOfTypes('ColorStyleTokenNode')) if (were[n.name]) { tree.patch(n, { name: were[n.name] }); did.styles.push(were[n.name]); }
const colours = LOOK.filter((it) => it.type === 'color');
const byName = () => Object.fromEntries(tree.getNodesOfTypes('ColorStyleTokenNode').map((n) => [n.name, n]));
let token = byName();
for (const it of colours) if (!token[it.title]) { tree.insert('ColorStyleTokenNode', `look-${it.name}`, { parent: tree.root, name: it.title, light: it.value }); did.styles.push(`+ ${it.title}`); }
token = byName();
const paint = (title) => tree.token(token[title]);

// 2. Whatever of ours stands on a page or on the canvas has its colours from them.
const board = Object.fromEntries(colours.map((it) => [`$control__look${it.group}.${key(it.name)}`, paint(it.title)]));
const code = (await api.components.list()).project.code;
const of = (file) => code[file]?.find((c) => c.type === 'component')?.id;
const ours = ['NeoflixStory.tsx', 'NeoflixScene.tsx', 'NeoflixFigure.tsx'].map(of);
for (const n of tree.getNodesOfTypes('ComponentInstanceNode')) if (ours.includes(n.component) && !n.$originalId) if (tries(`colours of ${n.name || n.id}`, () => tree.patch(n.id, board))) did.bound += 1;

// 3. The page on the canvas.
for (const n of tree.getNodesOfTypes('DesignPageNode')) if (n.name === 'What it is made of') tree.remove(n.id);
const text = Object.fromEntries(tree.getNodesOfTypes('TextStylePresetNode').filter((n) => !n.$originalId).map((n) => [n.name, n.id]));
let nr = 0;
const id = (what) => `sheet-${what}-${nr += 1}`;
const stack = (parent, name, more = {}) => tree.insert('FrameNode', id('box'), { parent, name, layout: 'stack', stackDirection: 'vertical', stackAlignment: 'start', stackDistribution: 'start', gap: '12px', width: '1fr', height: 'auto', ...more });
const says = (parent, style, words, tag = 'p', more = {}) => tree.insert('RichTextNode', id('text'), { parent, name: words.slice(0, 40), text: words, tag, textStylePreset: text[style], width: '1fr', height: 'auto', ...more });
const page = tree.insert('DesignPageNode', 'sheet-page', { parent: tree.root, name: 'What it is made of' });
const sheet = tree.insert('FrameNode', 'sheet', { parent: page, name: 'What it is made of', layout: 'stack', stackDirection: 'vertical', stackAlignment: 'start', stackDistribution: 'start', gap: '96px', padding: '80px', width: '1960px', height: '6480px', fill: paint('Ground'), left: '0px', top: '0px' });
const top = stack(sheet, 'Head', { maxWidth: '860px', gap: '20px' });
says(top, 'Title', 'What it is made of', 'h1');
says(top, 'Body', 'Everything the site looks like comes out of one list. The colours are this project’s own colour styles: change one, and the film, the drawings, the pages and whatever stands below change with it. The rest are controls on each thing below, in the same six groups.');
says(top, 'Small', 'What doesn’t follow, on purpose: the rooms in the film, and whatever is on a recording.');
const section = (name, words) => { const row = stack(sheet, name, { stackDirection: 'horizontal', gap: '60px' }); const head = stack(row, `${name}: what for`, { width: '340px' }); says(head, 'Heading', name, 'h2'); says(head, 'Body', words); return stack(row, `${name}: all of it`, { gap: '20px' }); };
const samples = [['Title', 'What if a mistake is on it?'], ['Heading', 'What people remember afterwards'], ['Name', 'A name in a list'], ['Quote', 'The best of what you know happens in your head.'], ['Small heading', 'Before the session'], ['Body', 'Nobody watches for the sake of finding a mistake. You look at how it went.'], ['Card text', 'On a card, one size smaller.'], ['Small', 'A source, or something to bear in mind.'], ['Label', 'To take along']];
for (const [group, what] of Object.entries(GROUPS)) {
  const box = section(group, what);
  const its = LOOK.filter((it) => it.group === group);
  const seen = its.filter((it) => it.type === 'color');
  if (seen.length) {
    const grid = tree.insert('FrameNode', id('grid'), { parent: box, name: 'Colour styles', layout: 'grid', gridColumnCount: 4, gridColumnMinWidth: '200px', gridRowHeightType: 'fit', gridAlignment: 'start', gap: '32px 20px', width: '1fr', height: 'auto' });
    for (const it of seen) { const card = stack(grid, it.title, { gap: '6px' }); tree.insert('FrameNode', id('swatch'), { parent: card, name: it.title, width: '1fr', height: '96px', radius: '16px', fill: paint(it.title), border: `1px solid ${paint('Line')}` }); says(card, 'Name', it.title, 'h3'); says(card, 'Small', it.says); }
  }
  if (group === 'Type') for (const [style, words] of samples) { const row = stack(box, style, { stackDirection: 'horizontal', gap: '24px', stackAlignment: 'center' }); says(row, 'Small', style, 'p', { width: '140px' }); says(row, style, words); }
  if (group === 'Corners') { const row = stack(box, 'How round', { stackDirection: 'horizontal', gap: '20px' }); for (const [n, words] of [['0px', '0'], ['16px', '1, as it is'], ['32px', '2']]) { const one = stack(row, words, { gap: '8px', width: '200px' }); tree.insert('FrameNode', id('corner'), { parent: one, name: words, width: '1fr', height: '110px', radius: n, fill: paint('Card') }); says(one, 'Small', words); } }
  const rest = its.filter((it) => it.type !== 'color');
  if (rest.length) { const list = stack(box, 'Controls', { gap: '10px' }); for (const it of rest) { const row = stack(list, it.title, { stackDirection: 'horizontal', gap: '24px', stackAlignment: 'center', fill: paint('Card'), radius: '16px', padding: '14px 20px' }); says(row, 'Name', it.title, 'h3', { width: '240px' }); says(row, 'Small', `${it.says}.`); says(row, 'Label', it.type === 'number' ? `${it.min} to ${it.max}${it.unit ? ` ${it.unit}` : ''}, now ${it.value}` : Object.keys(it.options).join(' / '), 'p', { width: '420px' }); } }
}
const made = stack(sheet, 'Out of it', { gap: '40px' });
says(made, 'Heading', 'And what is made out of it', 'h2');
const two = stack(made, 'Things', { stackDirection: 'horizontal', gap: '60px' });
const cols = [stack(two, 'From small', { gap: '72px' }), stack(two, 'to large', { gap: '72px' })];
const specimen = of('NeoflixSpecimen.tsx');
const left = ['people', 'colours', 'letters', 'things', 'steps', 'leads'];
const all = [];
for (const [is, title, what] of SPECIMENS) {
  const one = stack(cols[left.includes(is) ? 0 : 1], title, { gap: '14px' });
  says(one, 'Name', title, 'h3'); says(one, 'Small', what);
  const n = tries(is, () => tree.insert('ComponentInstanceNode', id('one'), { parent: one, name: title, component: specimen, width: '1fr', height: is === 'film' ? '560px' : 'auto', $control__shows: is, ...board }));
  if (n) all.push(n.id);
}

// 4. Everything in its folder.
const root = tree.getNodesOfTypes('VirtualFolderNode').find((n) => n.name === 'Assets' && n.referenceTypes);
const folder = (name) => tree.getNodesOfTypes('VirtualFolderNode').find((n) => n.name === name && n.$parentId === root.id) || tree.insert('VirtualFolderNode', id('folder'), { parent: root.id, name });
const refs = () => Object.fromEntries(tree.getNodesOfTypes('VirtualReferenceNode').map((n) => [n.reference, n]));
let have = refs();
const files = tree.getNodesOfTypes('CodeFileNode');
const engine = new Set(Object.keys(code).filter((p) => p.startsWith('engine/')).map((p) => p.slice(7)));
const puts = (name, nodes) => { const f = folder(name); for (const n of nodes) { const r = have[n.id]; if (r?.$parentId === f.id) continue; tries(`folder ${name}`, () => (r ? tree.move(r, f) : tree.insert('VirtualReferenceNode', id('ref'), { parent: f.id, reference: n.id }))); did.refs += 1; } };
const inGroup = (group) => colours.filter((it) => it.group === group).map((it) => token[it.title]);
puts('People', inGroup('People'));
puts('Colours', Object.values(token).filter((n) => !inGroup('People').includes(n)));
puts('Text styles', tree.getNodesOfTypes('TextStylePresetNode').filter((n) => !n.$originalId));
puts('Links, tables, quotes', tree.getNodesOfTypes('LinkStylePresetNode', 'TableStylePresetNode', 'BlockquoteStylePresetNode'));
puts('Components', files.filter((n) => /^Neoflix/.test(n.name) && !/Engine|Media|Frame/.test(n.name)));
puts('The engine (made by the bridge)', files.filter((n) => !/^Neoflix/.test(n.name) || /Engine|Media|Frame/.test(n.name)));
return { ...did, page: page.id, sheet: sheet.id, first: tree.get(all[0]), files: files.length, engine: engine.size };
