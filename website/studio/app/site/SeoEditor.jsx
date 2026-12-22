/**
 * SeoEditor.jsx — how each page appears in search results and when a link
 * is shared, from shared/routeMeta.js.
 *
 * The previews use routeMeta's own clampDescription/canonicalUrl, so they
 * cut and address things exactly as the build will.
 */
import React from 'react';
import { Search, Share2, Info, ArrowRight } from 'lucide-react';
import { useJsFile } from './useJsFile.js';
import { TextField } from './fields.jsx';
import { SiteLoading, FileProblem, SiteSection } from './common.jsx';
import { clampDescription, canonicalUrl } from '../../../shared/pageMeta.js';
import { assetUrl } from '../state/workspace.js';
import { usePagesIndex } from '../state/pages.js';
import { href } from '../lib/router.js';
import { STUDIO } from '../config.js';
import { isClosed } from '../../../shared/contributions.js';
import { SITE_PAGES } from '../../../site.pages.js';
import { CHIP, NAME_CHIP, NAME_TOKEN as TOKEN } from './nameToken.js';
import { areaOf } from '../../core/sitePages.js';
import { Badge } from '../components/ui.jsx';

export const ROUTES_FILE = 'website/shared/routeMeta.js';
export const OG_IMAGE = 'website/public/og-preview.png';

// A page's own title without the site's name, unless the Studio has a name for it.
const nameOf = (path, title) => {
  if (path === '/toolbox') return 'Toolbox (front page)';
  const page = SITE_PAGES.find((p) => p.live === path);
  return page ? areaOf(page) : String(title || path).split(` | ${TOKEN}`)[0];
};

export default function SeoEditor() {
  const file = useJsFile(ROUTES_FILE);
  const pages = usePagesIndex((s) => s.pages);
  if (file.status === 'error' || file.status === 'missing') return <FileProblem file={file} />;
  if (file.status !== 'ready') return <SiteLoading />;

  const siteName = STUDIO.siteName;
  const routes = file.get('ROUTE_META') || {};
  const resolve = (t) => String(t || '').split(TOKEN).join(siteName);
  const toolbox = Object.values(pages);
  const withDesc = toolbox.filter((p) => p.description).length;

  return (
    <>
      <div className="st-site-intro">
        <p>
          The title and description each page gives search engines, and the card people see when a link is shared. Titles are best under 60 characters; Google shows about {158} characters of a description.
        </p>
      </div>
      {Object.keys(routes).filter((path) => !isClosed(path)).map((path) => {
        const r = routes[path] || {};
        const base = `ROUTE_META['${path}']`;
        const title = resolve(r.title);
        const desc = clampDescription(r.description);
        return (
          <article key={path} className="st-pair">
            <header className="st-pair-head">
              <h3>{nameOf(path, r.title)}</h3>
              <Badge>
                <span className="st-mono">{path}</span>
              </Badge>
              {r.canonicalPath && <Badge tone="info">search engines are sent to {r.canonicalPath}</Badge>}
            </header>
            <div className="st-seo-grid">
              <div>
                <TextField
                  file={file}
                  path={`${base}.title`}
                  label="Title"
                  max={60}
                  {...NAME_CHIP}
                  hint={String(r.title || '').includes(TOKEN) ? `${CHIP} is filled in with “${siteName}”.` : undefined}
                />
                <TextField file={file} path={`${base}.description`} label="Description" multiline max={158} />
              </div>
              <div className="st-seo-previews">
                <GooglePreview url={canonicalUrl(path)} title={title} description={desc} />
                <SocialPreview title={title} description={desc} image={assetUrl(OG_IMAGE)} url={canonicalUrl(r.canonicalPath || path)} />
              </div>
            </div>
          </article>
        );
      })}

      <SiteSection icon={Share2} title="Sharing image" sub="The picture on every shared link">
        <article className="st-pair">
          <div className="st-seo-grid">
            <div>
              <TextField file={file} path="OG_IMAGE_ALT" label="Image description" hint="Read out by screen readers and shown when the image can’t load." />
              <p className="st-hint-text">The image is <code>og-preview.png</code> in the site’s public folder (1200×630 works best everywhere).</p>
            </div>
            <img className="st-og-image" src={assetUrl(OG_IMAGE)} alt={file.get('OG_IMAGE_ALT') || ''} />
          </div>
        </article>
      </SiteSection>

      <SiteSection icon={Search} title="Toolbox pages" sub="Each toolbox page describes itself">
        <article className="st-pair st-card-panel-body">
          <p style={{ marginTop: 0 }}>
            <strong>
              {withDesc} of {toolbox.length || '…'}
            </strong>{' '}
            toolbox pages have a description of their own. The rest borrow their opening paragraph, which works but is rarely the best summary. A toolbox page’s description is the grey line under its title in the editor.
          </p>
          <p className="st-row st-small st-muted" style={{ marginBottom: 0 }}>
            <Info size={14} /> Each paper with its own page uses its full title and abstract — edit those under Publications → Citation.
          </p>
          <a className="st-btn" href={href('health')} style={{ marginTop: 12, textDecoration: 'none', display: 'inline-flex' }}>
            See pages without a description <ArrowRight size={14} />
          </a>
        </article>
      </SiteSection>
    </>
  );
}

export function GooglePreview({ url, title, description }) {
  const u = new URL(url);
  const crumbs = [u.hostname.replace(/^www\./, ''), ...u.pathname.split('/').filter(Boolean)];
  return (
    <div className="st-serp" aria-label="Search result preview">
      <div className="st-serp-site">
        <span className="st-serp-favicon">{STUDIO.siteName[0]}</span>
        <span>
          <span className="st-serp-name">{STUDIO.siteName}</span>
          <span className="st-serp-url">{`https://${crumbs.join(' › ')}`}</span>
        </span>
      </div>
      <div className="st-serp-title">{title}</div>
      <div className="st-serp-desc">{description}</div>
    </div>
  );
}

export function SocialPreview({ title, description, image, url }) {
  return (
    <div className="st-social" aria-label="Shared link preview">
      <div className="st-social-img" style={{ backgroundImage: `url("${image}")` }} />
      <div className="st-social-body">
        <span className="st-social-host">{new URL(url).hostname.replace(/^www\./, '').toUpperCase()}</span>
        <strong>{title}</strong>
        <span>{description}</span>
      </div>
    </div>
  );
}
