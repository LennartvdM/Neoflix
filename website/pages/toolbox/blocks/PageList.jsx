import React, { useSyncExternalStore } from 'react';
import useTransitionNavigate from '../../../lib/hooks/useTransitionNavigate';
import { assetUrl } from '../../../lib/utils/assetUrl';
import { childrenOf, navTitle, pageMeta, toolboxVersion, watchToolbox } from '../docsIndex';

// {% pages %}: a card for every page right under this one, in the
// navigation's order, with its cover picture, name and description. Nobody keeps the list:
// a page that is added, moved or renamed is on it by itself. `of` is the page
// the block stands on (also in a thumbnail, which is drawn elsewhere).
export default function PageList({ of }) {
  useSyncExternalStore(watchToolbox, toolboxVersion);
  const navigate = useTransitionNavigate();
  const slugs = childrenOf(of);
  if (!slugs.length) return null;
  return (
    <div className="docs-cards docs-pagelist">
      {slugs.map((slug) => (
        <a
          key={slug}
          href={`/toolbox/${slug}`}
          className="docs-card"
          onClick={(e) => {
            if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            // The body's own click handler would navigate a second time.
            e.stopPropagation();
            navigate(`/toolbox/${slug}`);
          }}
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
