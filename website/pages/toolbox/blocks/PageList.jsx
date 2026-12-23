import React, { useSyncExternalStore } from 'react';
import useTransitionNavigate from '../../../lib/hooks/useTransitionNavigate';
import { assetUrl } from '../../../lib/utils/assetUrl';
import { isFresh } from '../news.js';
import { pathOf } from '../address.js';
import { childrenOf, navTitle, pageMeta, toolboxVersion, watchToolbox } from '../docsIndex';
import { say, sayDay } from '../../../shared/say.js';

// {% pages %}: a card for every page right under this one, in the
// navigation's order, with its cover picture, name and description. Nobody keeps the list:
// a page that is added, moved or renamed is on it by itself. `of` is the page
// the block stands on (also in a thumbnail, which is drawn elsewhere).
//
// As soon as one of them has news (news.js), or its people sent something in
// (scripts/lib/latest-sent.mjs), the cards are rows instead: a row has the
// room for it.
const today = () => new Date().toLocaleDateString('sv-SE'); // 2026-12-22
const month = (day) => sayDay(day, { month: 'long', year: 'numeric' });

export default function PageList({ of }) {
  useSyncExternalStore(watchToolbox, toolboxVersion);
  const navigate = useTransitionNavigate();
  const slugs = childrenOf(of);
  if (!slugs.length) return null;
  const follow = (to) => (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    // The body's own click handler would navigate a second time.
    e.stopPropagation();
    navigate(to);
  };
  const now = today();
  if (slugs.some((slug) => isFresh(pageMeta[slug]?.news, now) || pageMeta[slug]?.latest))
    return (
      <ul className="docs-rows">
        {slugs.map((slug) => {
          const { cover, description, news, latest } = pageMeta[slug] || {};
          return (
            <li key={slug} className="docs-row" data-cover={cover ? '' : undefined}>
              {cover && <img src={assetUrl(cover)} alt="" className="docs-card-img" loading="lazy" />}
              <div>
                <a href={pathOf(slug)} className="docs-row-title" onClick={follow(pathOf(slug))}>
                  {navTitle(slug)}
                </a>
                {description && <p>{description}</p>}
                {(isFresh(news, now) || latest) && (
                  <ul className="docs-row-news">
                    {isFresh(news, now) && (
                      <li>
                        {news.text} {news.on && <time dateTime={news.on}>{month(news.on)}</time>}
                      </li>
                    )}
                    {latest && (
                      <li>
                        {say('Latest {one}:', { one: say(latest.one) })}{' '}
                        <a href={latest.to} onClick={follow(latest.to)}>
                          {latest.title}
                        </a>{' '}
                        {latest.on && <time dateTime={latest.on}>{month(latest.on)}</time>}
                      </li>
                    )}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    );
  return (
    <div className="docs-cards docs-pagelist">
      {slugs.map((slug) => (
        <a
          key={slug}
          href={pathOf(slug)}
          className="docs-card"
          onClick={follow(pathOf(slug))}
        >
          {pageMeta[slug]?.cover && <img src={assetUrl(pageMeta[slug].cover)} alt="" className="docs-card-img" loading="lazy" />}
          <div className="docs-card-body">
            <p>{navTitle(slug)}</p>
            {pageMeta[slug]?.description && <p>{pageMeta[slug].description}</p>}
          </div>
        </a>
      ))}
    </div>
  );
}
