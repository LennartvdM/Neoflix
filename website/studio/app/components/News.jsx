/**
 * News.jsx — for admins: there is a newer Studio, what it brings, and the
 * way to the button that fetches it (core/news.js, server/news.js). On the
 * overview until it is put away, and in Settings always. Nothing for a
 * site that takes no updates.
 */
import React, { useEffect, useState } from 'react';
import { Check, ExternalLink, Link2, PackageOpen } from 'lucide-react';
import ours from '../../news.json';
import { updatePage, whatIsNew } from '../../core/news.js';
import { STUDIO } from '../config.js';
import { getBackend, useWs } from '../state/workspace.js';
import { setSetting, useSettings } from '../state/settings.js';
import { Button, toast } from './ui.jsx';
import '../styles/news.css';

const PAGE = updatePage(STUDIO.repo);
const asked = new WeakMap(); // once per sign-in

/** What is new, newest first; [] when this is the newest; null when there is nothing to say. */
function useNews() {
  const role = useWs((s) => s.user?.role);
  const [news, setNews] = useState(null);
  useEffect(() => {
    const backend = getBackend();
    if (role === 'moderator' || typeof backend?.readNews !== 'function') return undefined;
    if (!asked.has(backend)) asked.set(backend, backend.readNews().then((d) => d.news && whatIsNew(d.news, ours), () => null));
    let here = true;
    asked.get(backend).then((n) => here && setNews(n));
    return () => {
      here = false;
    };
  }, [role]);
  return news;
}

function What({ news, children }) {
  return (
    <>
      <ul className="st-news-list">
        {news.map((e) => (
          <li key={e.id}>{e.what}</li>
        ))}
      </ul>
      <p>
        Your site works without it. To get it, choose <strong>Run workflow</strong> on the page at GitHub. It tries the new version on your site first, and gives you a link to look at it. Nothing changes before you say so.
      </p>
      <p>You need a GitHub account that may change this site’s repository. Haven’t got one? Send the link to whoever looks after the site.</p>
      <div className="st-news-actions">
        <a className="st-btn" data-variant="primary" href={PAGE} target="_blank" rel="noopener noreferrer">
          <ExternalLink size={15} /> Open the page at GitHub
        </a>
        <Button icon={Link2} onClick={() => navigator.clipboard.writeText(PAGE).then(() => toast('Link copied'))}>
          Copy the link
        </Button>
        {children}
      </div>
    </>
  );
}

function Card({ title = 'New version of the Studio', children }) {
  return (
    <section className="st-card-panel st-news" aria-labelledby="st-news-title">
      <div className="st-card-panel-head">
        <PackageOpen size={15} aria-hidden="true" />
        <h2 id="st-news-title">{title}</h2>
      </div>
      <div className="st-card-panel-body">{children}</div>
    </section>
  );
}

/** On the overview, until it is put away or something newer comes. */
export function NewsCard() {
  const news = useNews();
  const away = useSettings((s) => s.newsAway);
  if (!news?.length || news[0].id === away) return null;
  return (
    <Card>
      <What news={news}>
        <Button
          variant="ghost"
          onClick={() => {
            setSetting('newsAway', news[0].id);
            toast('Put away. You find it in Settings.');
          }}
        >
          Not now
        </Button>
      </What>
    </Card>
  );
}

/** In Settings. */
export function NewsPanel() {
  const news = useNews();
  if (!news) return null;
  return (
    <Card title={news.length ? undefined : 'Version of the Studio'}>
      {news.length ? (
        <What news={news} />
      ) : (
        <p className="st-news-none">
          <Check size={16} aria-hidden="true" /> You have the newest.
        </p>
      )}
    </Card>
  );
}
