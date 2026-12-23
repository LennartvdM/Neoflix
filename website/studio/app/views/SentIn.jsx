/**
 * SentIn.jsx — *Sent in* (#/sent-in): what visitors filled in on the site
 * (website/site.contributions.js) and nobody has dealt with. Putting one on
 * its page adds it to that page's file, an unsaved edit like any other: it
 * can be corrected there first, and goes live the way every change does.
 */
import React from 'react';
import { RefreshCw } from 'lucide-react';
import { kindById, pageKindOf, usedKinds } from '../../../shared/contributions.js';
import { SITE_PAGES } from '../../../site.pages.js';
import { Button, IconButton, Spinner, toast, useAsk } from '../components/ui.jsx';
import SentInCard from '../components/SentInCard.jsx';
import { RemarkCards } from '../components/Remarks.jsx';
import { ToldCard, WhoAsked } from '../components/ToldCard.jsx';
import TopBar from '../components/TopBar.jsx';
import { whosePage } from '../../core/describedPage.js';
import { mailto, passOn } from '../../core/writeBack.js';
import { STUDIO } from '../config.js';
import { listedPages, usePagesIndex } from '../state/pages.js';
import { flatten, useSummary } from '../state/tree.js';
import { useJsFile } from '../site/useJsFile.js';
import { useWs } from '../state/workspace.js';
import { forget, letGo, markTaken, markTold, refreshSentIn, useSentIn } from '../state/sentIn.js';
import { href } from '../lib/router.js';
import '../styles/sent-in.css';

export default function SentIn() {
  const status = useSentIn((s) => s.status);
  const waiting = useSentIn((s) => s.waiting);
  const news = useSentIn((s) => s.news);
  const asked = useSentIn((s) => s.asked);
  const error = useSentIn((s) => s.error);
  const me = useWs((s) => s.user?.name || '');
  const ask = useAsk();
  React.useEffect(() => {
    refreshSentIn();
  }, []);
  const failed = (e) => toast(e.message, { tone: 'error' });
  const stop = async (a) => {
    const ok = await ask.confirm({
      title: 'Forget their address?',
      message: `${a.email} is deleted here, and you won’t be asked to write to them again. What they sent stays on the site.`,
      confirmLabel: 'Forget it',
      tone: 'danger',
    });
    if (ok) await forget(a.id).catch(failed);
  };
  const kinds = usedKinds().filter((k) => waiting.some((x) => x.kind === k.id));
  return (
    <>
      <TopBar title="Sent in" />
      <div className="st-scroll">
        <div className="st-panel-page st-sent">
          <div className="st-panel-head">
            <div style={{ flex: 1, minWidth: 220 }}>
              <h1>Sent in</h1>
              <p>What visitors filled in on the site. Only the site’s editors see it{usedKinds().some((k) => !k.onPages) && ', until you put it on its page'}.</p>
            </div>
            {status !== 'none' && <IconButton icon={RefreshCw} label="Look again" onClick={() => refreshSentIn()} />}
          </div>
          {(status === 'idle' || status === 'loading') && (
            <p className="st-card-panel st-sent-note">
              <Spinner /> Looking…
            </p>
          )}
          {status === 'none' && <p className="st-card-panel st-sent-note">Nothing is collected here. On the live site’s Studio, what visitors send in appears on this page.</p>}
          {status === 'error' && (
            <div className="st-card-panel st-sent-note">
              <span>{error}</span>
              <Button onClick={() => refreshSentIn()}>Try again</Button>
            </div>
          )}
          {status === 'ready' && !waiting.length && !news.length && <p className="st-card-panel st-sent-note">Nothing is waiting. When someone sends something, it appears here.</p>}
          {kinds.map((k) => k.onPages ? (
            <OfPages key={k.id} waiting={waiting.filter((x) => x.kind === k.id)} />
          ) : (
            <OfKind key={k.id} kind={k} asked={asked} waiting={waiting.filter((x) => x.kind === k.id)} />
          ))}
          {news.length > 0 && (
            <>
              <h2 className="st-sent-part">Write back</h2>
              {news.map((n) => (
                <ToldCard key={n.id} news={n} from={me} onTold={() => markTold(n).catch(failed)} onForget={() => stop(n)} />
              ))}
            </>
          )}
          {asked.length > 0 && <WhoAsked asked={asked} onForget={stop} />}
        </div>
      </div>
    </>
  );
}

function OfPages({ waiting }) {
  const tree = useSummary();
  const pages = (tree ? flatten(tree) : []).filter(({ node }) => node.path).map(({ node }) => ({ rel: node.path, title: node.title }));
  return <RemarkCards waiting={waiting} pages={pages} />;
}

function OfKind({ kind: { id }, asked, waiting }) {
  const kind = kindById(id);
  const of = kindById(pageKindOf(kind)); // what it answers, or itself
  const page = SITE_PAGES.find((p) => kind.on && p.part === of.id && !p.off); // none while it is switched off
  const file = useJsFile(kind.file);
  const tree = useSummary();
  const pages = usePagesIndex((s) => s.pages);
  const ask = useAsk();
  const me = useWs((s) => s.user?.name || null);
  const here = new Set((kind.list ? file.items(kind.list) : []).map((x) => x?.id));

  const over = (x) => file.items(of.list).find((y) => y?.id === x.to); // what it answers
  const about = (x) => (kind.answers ? over(x)?.[of.title] || null : undefined);
  const passing = (x) => {
    const to = asked.find((a) => a.id === x.to)?.email;
    return to && over(x) ? { to, href: mailto(to, passOn(x, over(x), { from: me, siteName: STUDIO.siteName, siteUrl: STUDIO.siteUrl })) } : null;
  };

  const subject = (x) => (kind.subjects ? file.items(kind.subjects).find((s) => s?.id === x.item.about)?.name : undefined);

  const put = (x) => {
    const whose = whosePage(kind, x.item, listedPages(tree, pages));
    // The newest first; answers in the order in which they came.
    if (!file.insert(kind.list, kind.answers ? file.items(kind.list).length : 0, { id: x.id, on: x.on, ...(kind.answers && { to: x.to }), ...x.item, ...(page.edit?.blocks.some((b) => b.list === kind.list && b.fields.some((f) => f.type === 'page')) && whose && { page: whose }) })) return;
    markTaken(x.id, me).catch(() => {});
    toast(`Added to ${page.nav}. It goes live when you publish this change.`, { tone: 'success' });
  };
  const down = async (x) => {
    const ok = await ask.confirm({
      title: kind.answers ? `Turn down the ${kind.one} from “${x.item[kind.title]}”?` : `Turn down “${x.item[kind.title]}”?`,
      message: `This deletes it for good${x.email ? ', with the address it came from. Write to them first if you want to' : ''}. They don’t get a message about it.`,
      confirmLabel: 'Turn down',
      tone: 'danger',
    });
    if (ok) await letGo(x.id).catch((e) => toast(e.message, { tone: 'error' }));
  };
  return waiting.map((x) => (
    <SentInCard key={x.id} kind={kind} sent={x} state={here.has(x.id) ? 'here' : x.taken ? 'elsewhere' : 'waiting'} pageName={page?.nav} about={about(x)} subject={subject(x)} editHref={page && href('site', page.id)} disabled={file.status !== 'ready'} onPut={() => put(x)} onTurnDown={() => down(x)} passing={kind.passedOn && passing(x)} onPassed={() => letGo(x.id).catch((e) => toast(e.message, { tone: 'error' }))} />
  ));
}
