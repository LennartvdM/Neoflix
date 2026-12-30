// @step Bringing the CMS up to date with the site
// Run inside the project (the connector's exec), right after in-framer.js: a drawing is found by the position of its part, so the two go together. __URL__: where content.json was uploaded;
// __IMAGES__: { <path of a still>: its address on Framer's servers } (on-framer.json). An item is known by its slug: it is changed in
// place, a new one is added, one that nobody has any more is taken away. What hasn't changed is left alone (also what somebody put right by hand in a field that is the same at the source).
const { tree } = api;
const { pages, parts } = await (await fetch('__URL__')).json();
const images = __IMAGES__;
for (const path of Object.keys(images)) images[path] = await tree.assetReference(images[path]);
const dry = false; // true: only say what it would do
const [P, R] = ['Pages', 'Parts'].map((name) => { const c = tree.getNodesOfTypes('CollectionNode').find((n) => n.name === name); return { c, v: Object.fromEntries(c.variables.map((x) => [x.name, x])) }; });
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const bare = (text) => text.replace(/\s+/g, '');
const once = (links) => links.filter((to, i) => to !== links[i - 1]); // (a link in Framer is in pieces where its letters change: the same address twice on end counts once)
const ofHtml = (html) => [bare(plain(html || '')), ...once([...(html || '').matchAll(/href="([^"]*)"/g)].map((m) => bare(plain(m[1]))))].join('|');
const ofNodes = (nodes) => { const [text, links] = [[], []]; const walk = (n) => { if (n.children?.length) { n.children.forEach(walk); return; } if (n.text) { text.push(n.text); if (n.link?.href) links.push(bare(n.link.href)); } }; (nodes || []).forEach(walk);
  return [bare(text.join('')), ...once(links)].join('|'); };
const idOf = (it) => /([\w-]+)\.webp/.exec(typeof it === 'string' ? it : it?.src || '')?.[1];
const did = { changed: {}, made: [], gone: [], wrong: [] };
const bring = (it, items, set) => {
  const have = Object.fromEntries(tree.get(it.c.id).children.map((n) => [n[`$control__${it.v.Slug.id}`], n]));
  items.forEach((item, at) => {
    const now = have[item.slug]; delete have[item.slug];
    const to = {};
    for (const [name, value] of Object.entries(set(item))) {
      const { id, type, initialValue } = it.v[name] || (() => { throw new Error(`no field ${name}`); })();
      const key = `$control__${id}`; const was = now?.[key];
      const same = type === 'richtext' ? ofHtml(value) === ofNodes(was) : type === 'image' ? !value || idOf(was) === idOf(value) : (was ?? initialValue ?? '') === (value ?? '');
      if (!same || (!now && value !== '' && value !== undefined)) { if (now || (value !== '' && value !== undefined)) { to[key] = value; if (now) (did.changed[name] ||= []).push(item.slug); } }
    }
    try {
      if (!now) { did.made.push(item.slug); if (!dry) tree.insert('CollectionItemNode', `new-${item.slug}`, { parent: it.c.id, index: at, ...to }); } else if (Object.keys(to).length && !dry) tree.patch(now.id, to);
    } catch (e) { did.wrong.push([item.slug, String(e.message).slice(0, 160)]); }
  });
  Object.entries(have).forEach(([slug, n]) => { did.gone.push(slug); if (!dry) tree.remove(n.id); });
};
bring(P, pages, (p) => ({ Title: p.title, Slug: p.slug, Order: p.order, Tag: p.tag, Summary: p.summary, Answer: p.answer, 'Not known': p.unknown, Sources: p.sources, Place: p.place, Picture: images[p.still], 'Film address': p.film, Chapter: p.chapter, 'Has units': !!p.units, ...Object.fromEntries(['Leiden', 'Vienna', 'Philadelphia', 'Melbourne'].map((name) => [name, p.units?.find((u) => u.name === name)?.body || ''])) }));
const page = Object.fromEntries(tree.get(P.c.id).children.map((n) => [n[`$control__${P.v.Slug.id}`], n.id]));
bring(R, parts, (p) => ({ Name: p.name, Slug: p.slug, Page: page[p.page], Order: p.order, 'Page slug': p.page, Kind: p.kind, Text: p.body, From: p.from ? `<p>${p.from}</p>` : '', Figure: p.figure, 'Has figure': p.figure >= 0, 'Shows text': !p.says, Sheet: p.kind === 'sheet' }));
return { ...did, changed: Object.fromEntries(Object.entries(did.changed).map(([name, slugs]) => [name, `${slugs.length}: ${slugs.slice(0, 5).join(', ')}`])), pages: tree.get(P.c.id).children.length, parts: tree.get(R.c.id).children.length };
