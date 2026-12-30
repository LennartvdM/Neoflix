/** "Look something up" on the contents: the site's own search (wider/find.js) in the site's own dress, as in travelling/Page.jsx. What it finds are links to a part of a page here. */
import React, { useMemo, useState } from 'react';
import '../../travelling/travelling.css';
import '../../travelling/page.css';
import { find } from '../../wider/find.js';
import { PLACES } from '../../wider/content/places.js';
import { ASK } from '../../travelling/site.js';
import { anchorOf } from './anchors.js';

const addressOf = ({ page, part, sheet }) => {
  const on = page || Object.keys(PLACES).find((slug) => PLACES[slug].sheets?.includes(sheet));
  const at = anchorOf(on, sheet ? `sheet-${sheet}` : { part });
  return `/questions/${on}${at ? `#${at}` : ''}`;
};
export default function Lookup() {
  const [asked, setAsked] = useState('');
  const words = asked.trim();
  const found = useMemo(() => (words.length >= 2 ? find(words, 8) : null), [words]);
  return (
    <div className="trv trv-pg nfx-figure nfx-lookup">
      <section className="trv-pg__lookup" role="search">
        <label htmlFor="trv-lookup">Look something up</label>
        <input id="trv-lookup" type="search" value={asked} onChange={(event) => setAsked(event.target.value)} placeholder="A word, or a whole question" autoComplete="off" spellCheck="false" enterKeyHint="search" />
        {words ? null : <p className="trv-pg__ask">For instance {ASK.map(([one]) => <button key={one} type="button" onClick={() => setAsked(one)}>{one}</button>)}</p>}
        <div aria-live="polite">
          {found && !found.length ? <p className="trv-pg__small">Nothing on these pages about “{words}”. Everything there is stands below, in the story’s order and by the moment you need it.</p> : null}
          {found?.length ? (
            <ol className="trv-pg__found">
              {found.map((hit) => (
                <li key={`${hit.page || hit.sheet}:${hit.part || ''}`}>
                  <a href={addressOf(hit)}>
                    <b>{hit.part || hit.title}</b>
                    {hit.sheet ? <i>To take along</i> : hit.part ? <i>{hit.title}</i> : null}
                    <span>{hit.says.map(([said, is], n) => (is ? <mark key={n}>{said}</mark> : said))}</span>
                  </a>
                </li>
              ))}
            </ol>
          ) : null}
        </div>
      </section>
    </div>
  );
}
