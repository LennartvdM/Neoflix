/**
 * DescribedEditor.jsx — the editor of a site page that is written down
 * rather than programmed: it draws what the page's `edit` in
 * website/site.pages.js describes (the format is explained there), so an
 * ordinary page needs no code in the Studio.
 *
 * `extras` is for the little a page has that a description can't say:
 * `foot(block, item)` is drawn under an item (NeoflixEditor.jsx).
 */
import React, { useId, useRef } from 'react';
import { Film, GripVertical, Plus, Trash2 } from 'lucide-react';
import { useJsFile } from './useJsFile.js';
import { TextField, CheckedField, MarkdownField, NumberField, StringListField, LaptopPreview } from './fields.jsx';
import { pageIcon } from './pageIcons.js';
import { stillFor } from './homeModel.js';
import PictureField from './PictureField.jsx';
import ExampleTexts from './ExampleTexts.jsx';
import { SiteLoading, FileProblem } from './common.jsx';
import { Badge, Button, IconButton, Toggle, useAsk } from '../components/ui.jsx';
import { NAME_CHIP, NAME_TOKEN } from './nameToken.js';
import { placeDrop } from './sortTabs.js';
import { MOVED_PAGES } from '../../../pages/toolbox/movedPages.js';
import { listedPages, usePagesIndex } from '../state/pages.js';
import { useSummary } from '../state/tree.js';
import { useSortable } from '../lib/useSortable.js';
import { getItems, removeItem } from '../../core/jsfields.js';
import { offPageOf } from '../../core/sitePages.js';
import { href } from '../lib/router.js';
import { ui } from '../state/ui.js';
import { assetUrl } from '../state/workspace.js';
import { aOne, fault, fileOf, itemTitle, newItem, placeForNew, standingUnder, staysLast, switchTo, valueIn } from '../../core/describedPage.js';

/** `page` never changes for a mounted editor (SitePage keys it by page), so neither does the number of hooks. */
export default function DescribedEditor({ page, extras }) {
  const files = Object.fromEntries(Object.keys(page.files).map((path) => [path, useJsFile(path)])); // eslint-disable-line react-hooks/rules-of-hooks
  const all = Object.values(files);
  const bad = all.find((f) => f.status === 'error' || f.status === 'missing');
  if (bad) return <FileProblem file={bad} />;
  if (all.some((f) => f.status !== 'ready')) return <SiteLoading />;

  const { intro, blocks } = page.edit;
  const fileFor = (at) => files[fileOf(page, at)];
  // For a picture: its page's folder, and whether an address still stands anywhere on the page.
  const pictures = { folder: page.pictures, inUse: (address) => all.some((f) => usesText(f, address)) };
  const lists = blocks.filter((b) => b.list && !b.under);
  const main = (
    <div className="st-site-main">
      {intro && (
        <div className="st-site-intro">
          <p>{intro}</p>
        </div>
      )}
      {blocks.map((b, i) => (b.list ? <Items key={b.list} page={page} block={b} file={fileFor(b.list)} pictures={pictures} extras={extras} /> : <Single key={i} block={b} fileFor={fileFor} pictures={pictures} />))}
    </div>
  );
  if (!lists.length) return main;
  const rails = lists.map((b) => <ItemList key={b.list} page={page} block={b} file={fileFor(b.list)} />);
  return (
    <div className="st-site-split">
      {rails.length > 1 ? <div className="st-site-tocs">{rails}</div> : rails}
      {main}
    </div>
  );
}

/** Does the newest text of `file` (not the one last drawn) hold this address? */
const usesText = (file, address) => !!file.latest()?.includes(address);

const anchor = (block, item) => `sec-${block.list}-${item?.id}`;

/** The page's preview turns to what she is working on, where the page can show one item (`spot` in site.pages.js). */
const lookAt = (page, block, item, group) => block.spot && item?.id && ui.set({ spot: { page: page.id, at: `${item.id}${group?.spot ? `/${group.spot}` : ''}` } });

/** Fields that exist once: a card with the block's name. */
function Single({ block, fileFor, pictures }) {
  return (
    <article className="st-pair st-site-article">
      <header className="st-pair-head">
        <h3>{block.label}</h3>
      </header>
      <div className="st-site-article-body">
        {block.fields.map((f) => (
          <DescribedField key={f.at} field={f} file={fileFor(f.at)} path={f.at} altPath={f.alt} pictures={pictures} />
        ))}
      </div>
    </article>
  );
}

/** A list: a card per item. */
function Items({ page, block, file, pictures, extras }) {
  const ask = useAsk();
  const items = file.items(block.list);
  const oneOfMore = page.edit.blocks.filter((b) => b.list).length > 1;
  const add = () => {
    const item = newItem(block, items);
    if (!file.insert(block.list, placeForNew(block, items), item)) return;
    requestAnimationFrame(() => {
      const card = document.getElementById(anchor(block, item));
      card?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      card?.querySelector('.st-site-article-body :is(input, textarea)')?.focus({ preventScroll: true });
    });
  };
  const remove = async (item) => {
    const title = itemTitle(block, item);
    const under = standingUnder(page, block, item.id, file.items);
    const n = under.reduce((sum, u) => sum + u.ids.length, 0);
    const too = n ? `${n === 1 ? `The ${under[0].block.one}` : `The ${n} ${under[0].block.label.toLowerCase()}`} under it ${n === 1 ? 'goes' : 'go'} too. ` : '';
    if (!(await ask.confirm({ title: `Remove “${title}”?`, message: `${too}It disappears from the page when this change is published. Until then you can discard the change to get it back.`, confirmLabel: 'Remove', tone: 'danger' }))) return;
    // By id: the list may have changed while the question was open.
    file.update((src) => {
      const without = (text, list, id) => {
        const i = getItems(text, list).findIndex((x) => x?.id === id);
        return i < 0 ? text : removeItem(text, list, i);
      };
      return under.reduce((text, u) => u.ids.reduce((t, id) => without(t, u.block.list, id), text), without(src, block.list, item.id));
    });
  };
  return (
    <>
      {oneOfMore && (items.length > 0 || block.add) && <h2 className="st-list-head">{block.label}</h2>}
      {items.map((item, i) => {
        const badge = block.badges?.[item?.id];
        const BadgeIcon = badge && pageIcon(badge);
        const over = block.under && file.items(block.under.list).find((x) => x?.id === item?.[block.under.by]);
        const overBlock = block.under && page.edit.blocks.find((b) => b.list === block.under.list);
        return (
        <article key={item?.id || i} className="st-pair st-site-article" id={anchor(block, item)} onFocus={(e) => !e.target.closest('.st-field-group') && lookAt(page, block, item)}>
          <header className="st-pair-head">
            <span className="st-pair-n">{i + 1}</span>
            <h3>{itemTitle(block, item)}</h3>
            {badge ? (
              <Badge tone="info">
                <BadgeIcon size={11} /> {badge.text}
              </Badge>
            ) : (
              block.showId && <Badge>#{item?.id}</Badge>
            )}
            {over && <span className="st-under">under “{itemTitle(overBlock, over)}”</span>}
            {(block.add || block.under) && !staysLast(block, item) && (
              <>
                <span className="st-spacer" />
                <IconButton icon={Trash2} size="sm" label={`Remove ${itemTitle(block, item)}`} onClick={() => remove(item)} />
              </>
            )}
          </header>
          <div className="st-site-article-body">
            <ItemFields fields={block.fields} item={item} base={`${block.list}[id=${item?.id}]`} file={file} pictures={pictures} />
            {block.groups?.map((g) => {
              const inIt = valueIn(item, g.at);
              return (
                <section key={g.at} className="st-field-group" aria-label={g.label} onFocus={() => lookAt(page, block, item, g)}>
                  <h4>{g.label}</h4>
                  {inIt == null ? <p className="st-hint-text">{g.none}</p> : <ItemFields fields={g.fields} item={inIt} base={`${block.list}[id=${item?.id}].${g.at}`} file={file} pictures={pictures} />}
                </section>
              );
            })}
            {extras?.foot?.(block, item)}
          </div>
        </article>
        );
      })}
      {block.add && (
        <div>
          <Button icon={Plus} onClick={add}>
            Add {aOne(block.one)}
          </Button>
        </div>
      )}
    </>
  );
}

/** The fields of one item. One that is `maybe` is only there for the items that have it. */
const ItemFields = ({ fields = [], item, base, file, pictures }) =>
  fields
    .filter((f) => !f.maybe || valueIn(item, f.at) !== undefined)
    .map((f) => <DescribedField key={f.at} field={f} file={file} path={`${base}.${f.at}`} item={item} base={base} altPath={f.alt && `${base}.${f.alt}`} pictures={pictures} />);

function DescribedField({ field: f, file, path, item, base, altPath, pictures }) {
  if (f.type === 'picture') return <PictureField file={file} path={path} altPath={altPath} label={f.label} hint={f.hint} {...pictures} />;
  if (f.type === 'markdown') return <MarkdownField file={file} path={path} label={f.label} minRows={f.rows} />;
  if (f.type === 'day') return <DayField field={f} file={file} path={path} />;
  if (f.type === 'number') return <NumberField file={file} path={path} label={f.label} hint={f.hint} min={f.min} max={f.max} />;
  if (f.type === 'strings') return <StringListField file={file} path={path} label={f.label} hint={f.hint} addLabel={f.add} />;
  if (f.type === 'switch') return <SwitchField field={f} file={file} path={path} item={item} />;
  if (f.type === 'choice') return <ChoiceField field={f} file={file} path={path} />;
  if (f.type === 'page') return <PageField field={f} file={file} path={path} />;
  if (f.type === 'video') return <VideoPlace field={f} file={file} item={item} base={base} />;
  if (f.needed || f.type === 'email') return <CheckedField file={file} path={path} label={f.label} hint={f.hint} max={f.max} type={f.type} fault={(t) => fault(f, t)} />;
  return <PlainField field={f} file={file} path={path} />;
}

/** One of the toolbox's pages that stand on a list of pages; nothing to choose while there are none. */
function PageField({ field: f, file, path }) {
  const tree = useSummary();
  const all = usePagesIndex((s) => s.pages);
  const kept = file.get(path) || '';
  const now = MOVED_PAGES[kept] || kept;
  const id = useId();
  const pages = tree ? listedPages(tree, all) : [];
  if (!pages.length && !now) return null;
  return (
    <div className="st-field st-site-field">
      <label htmlFor={id}>{f.label}</label>
      <select id={id} className="st-input" value={now} onChange={(e) => file.set(path, e.target.value)}>
        <option value="">{f.none}</option>
        {now && !pages.some((p) => p.slug === now) && <option value={now}>{now}</option>}
        {pages.map((p) => (
          <option key={p.slug} value={p.slug}>
            {p.title}
          </option>
        ))}
      </select>
      {f.hint && <div className="st-hint-text">{f.hint}</div>}
    </div>
  );
}

/** A date. Half a date isn't kept: the browser gives '' until it is whole. */
function DayField({ field: f, file, path }) {
  const id = useId();
  return (
    <div className="st-field st-site-field">
      <label htmlFor={id}>{f.label}</label>
      <input id={id} type="date" className="st-input" value={file.get(path) || ''} onChange={(e) => (e.target.value || !f.needed) && file.set(path, e.target.value)} />
      {f.hint && <div className="st-hint-text">{f.hint}</div>}
    </div>
  );
}

/** One of the items of another list on the page. A choice whose item was removed counts as none. */
function ChoiceField({ field: f, file, path }) {
  const items = f.options ? Object.entries(f.options).map(([kept, name]) => ({ id: kept, name })) : file.items(f.from);
  const now = file.get(path);
  const id = useId();
  if (!items.length && !now) return null;
  return (
    <div className="st-field st-site-field">
      <label htmlFor={id}>{f.label}</label>
      <select id={id} className="st-input" value={items.some((x) => x?.id === now) ? now : ''} onChange={(e) => file.set(path, e.target.value)}>
        {!f.options && <option value="">{f.none}</option>}
        {items.map((x) => (
          <option key={x.id} value={x.id}>
            {String(x[f.options ? 'name' : f.name] || '').trim() || 'Without a name'}
          </option>
        ))}
      </select>
      {f.hint && <div className="st-hint-text">{f.hint}</div>}
      {f.at === 'SITE_LANG' && <ExampleTexts lang={now} />}
    </div>
  );
}

const localDay = () => new Date().toLocaleDateString('sv-SE'); // 2026-12-22

/** On or off, and the day it was switched; for an item of a list, with a picture of what it switches (`still`). */
function SwitchField({ field: f, file, path, item }) {
  const on = !!file.get(path);
  const first = useRef(null);
  first.current ||= { on, since: f.since && file.get(f.since) };
  const page = offPageOf(f.at);
  const still = f.still && valueIn(item, f.still.name);
  return (
    <div className="st-field st-site-field st-switch-field">
      {still && <img src={assetUrl(`${f.still.in}${still}.webp`)} alt="" data-off={!on || undefined} />}
      <div>
      <Toggle checked={on} label={f.label} onChange={(v) => file.setMany(switchTo({ ...f, at: path }, v, first.current, localDay()))} />
      {f.hint && <div className="st-hint-text">{f.hint}</div>}
      {page && (
        <a className="st-switch-page" href={href('site', page.id)}>
          {on ? 'Change the words on the page' : 'Get its words ready first'}
        </a>
      )}
      </div>
    </div>
  );
}

/** A text; where it was written with the site's name filled in, she sees that as {site name}. */
function PlainField({ field: f, file, path }) {
  const named = useRef(false);
  named.current ||= String(file.get(path) ?? '').includes(NAME_TOKEN);
  return <TextField file={file} path={path} label={f.label} hint={f.hint} max={f.max} multiline={f.type === 'long'} {...(named.current && NAME_CHIP)} />;
}

const paragraphs = (md) => String(md || '').split(/\n\s*\n/).filter((p) => p.trim()).length;

/** The clip an item has, and after which paragraph of its text it sits. */
function VideoPlace({ field: f, file, item, base }) {
  const video = item?.[f.at];
  if (!video) return null;
  return (
    <div className="st-site-video-row">
      <LaptopPreview still={stillFor(video)} label={f.label || 'Video'} />
      <div className="st-field st-site-field" style={{ flex: 1 }}>
        <label style={{ justifyContent: 'flex-start', gap: 6 }}>
          <Film size={13} /> Video position
        </label>
        <select className="st-input" value={item[f.after] ?? ''} onChange={(e) => file.set(`${base}.${f.after}`, Number(e.target.value))}>
          {Array.from({ length: Math.max(paragraphs(item[f.within]), 1) }, (_, k) => (
            <option key={k + 1} value={k + 1}>
              After paragraph {k + 1}
            </option>
          ))}
        </select>
        {f.hint && <div className="st-hint-text">{f.hint}</div>}
      </div>
    </div>
  );
}

/**
 * The items in page order, beside the editor: drag one (or Alt + an arrow
 * key) to move it on the page, and the numbers follow. The ones in `last`
 * stay at the end.
 */
function ItemList({ page, block, file }) {
  const items = file.items(block.list);
  const pinned = (i) => block.fixed || staysLast(block, items[i]);
  const sort = useSortable({
    count: items.length,
    place: (from, to) => placeDrop({ count: items.length, from, to, pinned }),
    onMove: (from, to) => file.move(block.list, from, to),
    describe: (i) => itemTitle(block, items[i]),
  });
  return (
    <nav className="st-site-toc" aria-label={block.label} data-sortable={sort.dragging || undefined}>
      <div className="st-rail-title">{block.label}</div>
      {items.map((s, i) => (
        <a
          key={s?.id || i}
          href={`#${anchor(block, s)}`}
          {...sort.rowProps(i)}
          aria-keyshortcuts={pinned(i) ? undefined : 'Alt+ArrowUp Alt+ArrowDown'}
          title={block.fixed ? undefined : pinned(i) ? `${itemTitle(block, s)} stays at the end of the page` : 'Drag to change the order on the page'}
          onClick={(e) => {
            e.preventDefault();
            lookAt(page, block, s);
            document.getElementById(anchor(block, s))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
        >
          <span className="st-pair-n">{i + 1}</span>
          <span className="st-truncate">{itemTitle(block, s)}</span>
          {!pinned(i) && <GripVertical className="st-sort-grip" size={13} aria-hidden="true" />}
        </a>
      ))}
      <span className="st-sr" aria-live="polite">
        {sort.announce}
      </span>
    </nav>
  );
}
