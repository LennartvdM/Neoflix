/**
 * HomeEditor.jsx — the homepage's words, laptop, tablet and phone side by side.
 *
 * Each sentence appears once, with both of its shapes: the laptop's two
 * lines (story.data.js) and the phone's lines (HomePhone.jsx). Tablets
 * show the laptop's words in an arrangement of their own, so they are
 * drawn too, between the two, but have no words to edit. The two
 * are compared on every keystroke; when they disagree the card says so
 * and offers to carry the laptop wording across (CLAUDE.md, rule 3).
 */
import React, { useMemo } from 'react';
import { ArrowRightLeft, Sparkles, MessageSquareQuote, Accessibility, MousePointerClick, PanelBottom } from 'lucide-react';
import { useJsFile } from './useJsFile.js';
import { AddressField, TextField, NumberField, PhoneLinesField, LaptopPreview, LaptopStoryPreview, PhonePreview, TabletPreview, TabletStoryPreview, IntroScreen, SyncBadge } from './fields.jsx';
import {
  HOME_FILES, HOME_STORIES, publicFile, stillFor, sentenceOf, headerText, linesText, sameWords,
  linesFromHeader, linesFromMarkup, labelFor, phoneLinesFromSentence,
} from './homeModel.js';
import { yearsSince } from '../../../lib/utils/yearsSince.js';
import { Button, Badge } from '../components/ui.jsx';
import { SiteLoading, SiteSection, FileProblem } from './common.jsx';

const NEOFLIX_CONTENT = 'website/pages/neoflix/content.js';

/** Which side of a laptop screen a story's video is seen on. `orientation`
 *  names the edge the layout measures it from — the opposite one. */
const videoSideOf = (story, key) => (story.get(`STORIES.${key}.orientation`) === 'video-left' ? 'right' : 'left');

/** A phone panel's poster as a repo path. Some panels name a constant
 *  (`poster: INTRO_BLUR_POSTER`), which arrives as `{ $ref }`. */
const posterOf = (phone, panel) => {
  const p = panel?.poster ?? phone.get('INTRO_BLUR_POSTER');
  return publicFile(p && typeof p === 'object' && p.$ref ? phone.get(p.$ref) : p);
};

export default function HomeEditor() {
  const story = useJsFile(HOME_FILES.story);
  const phone = useJsFile(HOME_FILES.phone);
  const content = useJsFile(HOME_FILES.content);
  const hero = useJsFile(HOME_FILES.hero);
  const neoflix = useJsFile(NEOFLIX_CONTENT);
  const files = [story, phone, content, hero];
  const bad = files.find((f) => f.status === 'error' || f.status === 'missing');
  if (bad) return <FileProblem file={bad} />;
  if (files.some((f) => f.status !== 'ready')) return <SiteLoading />;

  const sectionTitle = (id) => (neoflix.items('sections').find((s) => s?.id === id) || {}).title;

  // How many sentences agree across the two surfaces.
  const checks = HOME_STORIES.flatMap((s) => {
    const header = story.get(`STORIES.${s.key}.header`);
    const panel = phone.get(`MOBILE_PANELS[id=${s.chapter}]`);
    return [
      headerText(header) === headerText(panel?.chapterHeader),
      ...story.items(`STORIES.${s.key}.headlines`).map((h) => sameWords(sentenceOf(h), linesText(phone.get(`MOBILE_PANELS[target=${h?.sectionTarget}]`)?.lines))),
    ];
  });
  const inSync = checks.filter(Boolean).length;

  return (
    <>
      <div className="st-site-intro">
        <div>
          <p>
            The homepage is drawn twice — once for laptops and tablets, once for phones — and each version has its own copy of every sentence. Here they sit side by side, so a change can’t reach one and miss the other.
          </p>
        </div>
        <SyncBadge ok={inSync === checks.length} label={inSync === checks.length ? `All ${checks.length} sentences match` : `${checks.length - inSync} of ${checks.length} sentences differ`} />
      </div>

      <SiteSection icon={Sparkles} title="Opening" sub="The first thing visitors see">
        <HeroCard hero={hero} content={content} phone={phone} />
      </SiteSection>

      {HOME_STORIES.map((s) => (
        <SiteSection key={s.key} icon={MessageSquareQuote} title={s.name} sub={s.blurb}>
          <ChapterCard s={s} story={story} phone={phone} />
          {story.items(`STORIES.${s.key}.headlines`).map((h, i) => (
            <SentenceCard key={h?.sectionTarget || i} s={s} i={i} h={h} story={story} phone={phone} opens={sectionTitle(h?.sectionTarget)} />
          ))}
        </SiteSection>
      ))}

      <SiteSection icon={PanelBottom} title="Footer" sub="At the end of the page, on laptops and tablets">
        <div className="st-card-panel st-card-panel-body">
          <TextField file={content} path="FOOTER.line" label="Under the site’s name" max={80} />
          <NumberField file={content} path="FOOTER.since" label="Copyright since" min={1901} max={new Date().getFullYear()} hint={`The footer says © ${yearsSince(content.get('FOOTER.since'))}. The last year follows the calendar by itself.`} />
          <TextField file={content} path="FOOTER.maker" label="Created by" hint="Leads to the contact address. Empty, and the line is left out." />
          <div className="st-site-grid-3">
            <TextField file={content} path="FOOTER.supportedBy" label="Before the supporter" />
            <TextField file={content} path="FOOTER.supporter" label="Supporter" hint="Empty, and the line is left out." />
            <AddressField file={content} path="FOOTER.supporterLink" label="Link to the supporter" hint="The address of their website" />
          </div>
        </div>
      </SiteSection>

      <SiteSection icon={Accessibility} title="Video descriptions" sub="Read by screen readers in place of each laptop video" collapsible>
        <div className="st-card-panel st-card-panel-body">
          {HOME_STORIES.map((s) => (
            <div key={s.key} className="st-site-grid-3" style={{ marginBottom: 8 }}>
              {story.items(`STORIES.${s.key}.mainVideos`).map((v, i) => (
                <TextField key={i} file={story} path={`STORIES.${s.key}.mainVideos[${i}].alt`} label={`${s.name} · video ${i + 1}`} />
              ))}
            </div>
          ))}
        </div>
      </SiteSection>
    </>
  );
}

// --- opening -------------------------------------------------------------------------

function HeroCard({ hero, content, phone }) {
  const words = hero.items('WORDS');
  const intro = phone.get('MOBILE_PANELS[id=intro]');
  const keepLead = (orig) => (v) => `${String(orig).match(/^\s*/)[0]}${v.replace(/^\s+/, '')}`;
  return (
    <article className="st-pair">
      <div className="st-pair-stage">
        <LaptopPreview pale>
          <IntroScreen words={words} tagline={content.get('TAGLINE')} />
        </LaptopPreview>
        <TabletPreview>
          <IntroScreen words={words} tagline={content.get('TAGLINE')} device="tablet" />
        </TabletPreview>
        <PhonePreview poster={posterOf(phone, intro)} lines={intro?.lines} />
      </div>
      <div className="st-pair-fields">
        <div>
          <h4>Laptop &amp; tablet</h4>
          <div className="st-site-grid-3">
            {words.map((w, i) => (
              <TextField key={i} file={hero} path={`WORDS[${i}].text`} label={`Word ${i + 1}`} display={(v) => v.replace(/^\s+/, '')} store={keepLead(w?.text ?? '')} />
            ))}
          </div>
          <TextField file={content} path="TAGLINE" label="Tagline" hint="Under the three words. It is also part of the page’s main heading for search engines and screen readers." max={70} />
        </div>
        <div>
          <h4>Phone</h4>
          <PhoneLinesField
            lines={intro?.lines}
            label="Opening lines"
            onChange={(markups) => phone.set('MOBILE_PANELS[id=intro].lines', linesFromMarkup(markups, intro?.lines))}
          />
          <TextField file={phone} path="MOBILE_PANELS[id=intro].label" label="Read aloud as" hint="What screen readers announce for this first screen." />
        </div>
      </div>
    </article>
  );
}

// --- chapter headings ----------------------------------------------------------------

function ChapterCard({ s, story, phone }) {
  const hPath = `STORIES.${s.key}.header`;
  const pPath = `MOBILE_PANELS[id=${s.chapter}]`;
  const header = story.get(hPath) || {};
  const panel = phone.get(pPath) || {};
  const sync = headerText(header) === headerText(panel.chapterHeader);

  const writePhone = (h) => {
    const lines = linesFromHeader(h);
    phone.setMany({
      [`${pPath}.chapterHeader`]: h,
      [`${pPath}.lines`]: lines,
      [`${pPath}.label`]: labelFor(linesText(lines), panel.label),
    });
  };
  const setPart = (key, value) => {
    const next = { ...header, [key]: value };
    story.set(`${hPath}.${key}`, value);
    writePhone({ ...(panel.chapterHeader || header), [key]: value, ...(sync ? next : {}) });
  };
  const part = (key, label, hint) => (
    <div className="st-field st-site-field">
      <label>{label}</label>
      <input className="st-input" value={header[key] ?? ''} onChange={(e) => setPart(key, e.target.value)} />
      {hint && <div className="st-hint-text">{hint}</div>}
    </div>
  );

  return (
    <article className="st-pair" data-chapter>
      <header className="st-pair-head">
        <Badge tone="purple">Chapter heading</Badge>
        <h3>{headerText(header)}</h3>
        <SyncBadge ok={sync} />
      </header>
      <div className="st-pair-stage">
        <LaptopStoryPreview
          header={header}
          headlines={story.items(`STORIES.${s.key}.headlines`)}
          active={0}
          still={stillFor(story.get(`STORIES.${s.key}.mainVideos[0].video`))}
          backdrop={stillFor(story.get(`STORIES.${s.key}.blurVideos[0].video`))}
          videoSide={videoSideOf(story, s.key)}
        />
        <TabletStoryPreview
          header={header}
          headlines={story.items(`STORIES.${s.key}.headlines`)}
          active={0}
          still={stillFor(story.get(`STORIES.${s.key}.mainVideos[0].video`))}
          backdrop={stillFor(story.get(`STORIES.${s.key}.blurVideos[0].video`))}
        />
        <PhonePreview poster={posterOf(phone, panel)} header={panel.chapterHeader} />
      </div>
      <div className="st-pair-fields" data-single>
        <div>
          <div className="st-site-grid-3">
            {part('line1', 'First line')}
            {part('line2highlight', 'Highlighted word', 'Shown in teal')}
            {part('line2suffix', 'After the highlight')}
          </div>
          <div className="st-site-grid-3">
            {part('line3', 'Next line')}
            {'line4' in header && part('line4', 'Last line')}
          </div>
          <p className="st-hint-text" style={{ margin: 0 }}>
            One heading, written once: the laptop, the tablet and the phone all show it, and the phone’s spoken version follows automatically.
          </p>
        </div>
      </div>
      {!sync && (
        <div className="st-pair-sync">
          <span>
            The phone still says: “<strong>{headerText(panel.chapterHeader)}</strong>”
          </span>
          <Button size="sm" icon={ArrowRightLeft} onClick={() => writePhone(header)}>
            Use the laptop heading on the phone
          </Button>
        </div>
      )}
    </article>
  );
}

// --- one story sentence ----------------------------------------------------------------

function SentenceCard({ s, i, h, story, phone, opens }) {
  const base = `STORIES.${s.key}.headlines[${i}]`;
  const pPath = `MOBILE_PANELS[target=${h?.sectionTarget}]`;
  const panel = phone.get(pPath);
  const sentence = sentenceOf(h);
  const sync = panel ? sameWords(sentence, linesText(panel.lines)) : false;
  const still = useMemo(() => stillFor(story.get(`STORIES.${s.key}.mainVideos[${i}].video`)), [story, s.key, i]);
  // The tablet's ground: this video's blurred twin (the section's first, failing that).
  const backdrop = stillFor(story.get(`STORIES.${s.key}.blurVideos[${i}].video`) || story.get(`STORIES.${s.key}.blurVideos[0].video`));

  const writeLines = (lines) =>
    phone.setMany({
      [`${pPath}.lines`]: lines,
      [`${pPath}.label`]: labelFor(linesText(lines), panel?.label),
    });

  return (
    <article className="st-pair">
      <header className="st-pair-head">
        <span className="st-pair-n">{i + 1}</span>
        <h3>{sentence.replace(/‑/g, '-')}</h3>
        <SyncBadge ok={sync} />
      </header>
      <div className="st-pair-stage">
        <LaptopStoryPreview header={story.get(`STORIES.${s.key}.header`)} headlines={story.items(`STORIES.${s.key}.headlines`)} active={i} still={still} backdrop={backdrop} videoSide={videoSideOf(story, s.key)} />
        <TabletStoryPreview header={story.get(`STORIES.${s.key}.header`)} headlines={story.items(`STORIES.${s.key}.headlines`)} active={i} still={still} backdrop={backdrop} />
        {panel ? <PhonePreview poster={posterOf(phone, panel)} lines={panel.lines} /> : <div className="st-phone-missing">No phone panel</div>}
      </div>
      <div className="st-pair-fields">
        <div>
          <h4>Laptop &amp; tablet</h4>
          <TextField file={story} path={`${base}.firstLine`} label="First line" />
          <TextField file={story} path={`${base}.secondLine`} label="Second line" />
        </div>
        <div>
          <h4>Phone</h4>
          {panel ? <PhoneLinesField lines={panel.lines} label="Lines" onChange={(markups) => writeLines(linesFromMarkup(markups, panel.lines))} /> : <p className="st-muted">This sentence has no phone panel.</p>}
        </div>
      </div>
      {!sync && panel && (
        <div className="st-pair-sync">
          <span>
            The phone says: “<strong>{linesText(panel.lines)}</strong>”
          </span>
          <Button size="sm" icon={ArrowRightLeft} onClick={() => writeLines(phoneLinesFromSentence(h.firstLine, h.secondLine, panel.lines))}>
            Copy the laptop wording to the phone
          </Button>
        </div>
      )}
      {opens && (
        <footer className="st-pair-foot">
          <MousePointerClick size={13} /> Clicking this opens “{opens}” on the Neoflix page.
        </footer>
      )}
    </article>
  );
}
