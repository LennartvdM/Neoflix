/** The homepage: one tree for every width. Its words are in content.js. */
import React from 'react';
import useTransitionNavigate from '../../lib/hooks/useTransitionNavigate';
import { useContentVersion } from '../../lib/contentVersion';
import { assetUrl } from '../../lib/utils/assetUrl';
import { renderMarkdown } from '../../lib/utils/renderMarkdown';
import { CONTACT_EMAIL, SITE_NAME } from '../../site.config.js';
import { HOME, POINTS, TAGLINE } from './content';
import './home.css';

export default function Home() {
  useContentVersion(); // the Studio's preview changes the words
  const go = useTransitionNavigate();
  // Links to the site's own pages open inside the app.
  const onClick = (e) => {
    const link = e.target.closest('a[href^="/"]');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    go(link.getAttribute('href'));
  };
  return (
    <div className="home" onClick={onClick}>
      <div className="home-inner">
        <header className="home-opening" data-photo={HOME.photo ? '' : undefined}>
          <div>
            <h1>{TAGLINE}</h1>
            <p className="home-lede">{HOME.lede}</p>
            {HOME.button && (
              <a className="home-button" href="/toolbox">
                {HOME.button}
              </a>
            )}
          </div>
          {HOME.photo && <img src={assetUrl(HOME.photo)} alt={HOME.photoAlt} />}
        </header>
        {POINTS.length > 0 && (
          <div className="home-points">
            {POINTS.map((p) => (
              <section key={p.id}>
                <h2>{p.title}</h2>
                <div dangerouslySetInnerHTML={{ __html: renderMarkdown(p.text) }} />
              </section>
            ))}
          </div>
        )}
        <footer className="home-foot">
          <span>{SITE_NAME}</span>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <a href="/privacy">Privacy</a>
        </footer>
      </div>
    </div>
  );
}
