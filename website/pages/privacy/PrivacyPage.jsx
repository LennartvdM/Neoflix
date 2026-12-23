/**
 * /privacy — what the site knows about the people who read it and the
 * people who edit it. One tree for every width: a document, like
 * /publications.
 *
 * Every sentence here describes what the code does, so it changes when
 * the code does, not when the words want polishing: the beacon and its
 * totals (lib/visits.js, studio/server/visits.js, CLAUDE.md rule 8), the
 * Vimeo player (when ours.js says there is one), what is kept in the
 * browser (toolbox checklists, Navbar/ScrollSnap, useDownloadGuard), and
 * the Studio's Google sign-in (studio/server/gate.js, accounts.js). Change
 * one of those in a way a reader would care about, and change this page
 * and its date (ours.js) in the same commit. Google's OAuth consent screen links
 * here, so it must stay at this address. What only this site does or is
 * stands in ours.js.
 */
import React from 'react';
import useTransitionNavigate from '../../lib/hooks/useTransitionNavigate';
import { CONTACT_EMAIL, SITE_NAME } from '../../site.config.js';
import { PARTS } from '../../site.parts.js';
import { inWords, lastSwitched, openKinds, remarkKind } from '../../shared/contributions.js';
import { AUTHORITY, CONTACT_PAGE, PAPERS, PUBLIC_SOURCE, UNTIL_TAB_CLOSES, UPDATED as OURS, VIMEO_FILM, WHO } from './ours.js';
import './privacy.css';

const CONTACT = CONTACT_EMAIL;
const UPDATED = lastSwitched(OURS);
const KINDS = openKinds(); // what visitors can send in (site.contributions.js)
const ANSWERED = KINDS.some((k) => k.answers && !k.passedOn);
const REACHED = KINDS.filter((k) => k.reach && !k.passedOn); // sent with an address, and over after a day
const REMARK = remarkKind(); // about a page, and never on the site
const SHOWN = KINDS.filter((k) => !k.onPages);
const PASSED_ON = KINDS.filter((k) => k.passedOn);

export default function PrivacyPage() {
  const transitionNavigate = useTransitionNavigate();
  const Inner = ({ to, children }) => (
    <a
      href={to}
      onClick={(e) => {
        e.preventDefault();
        transitionNavigate(to);
      }}
    >
      {children}
    </a>
  );
  const Out = ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
  const updated = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${UPDATED}T12:00:00Z`));

  return (
    <div className="privacy-page">
      <article className="privacy-page__inner">
        <header className="privacy-page__head">
          <p className="privacy-page__kicker">Privacy</p>
          <h1>What this site knows about you</h1>
          <p className="privacy-page__lede">
            Very little. {SITE_NAME} sets no cookies, shows no ads and doesn’t follow you around the web. That is why there is no cookie banner:
            there is nothing to agree to.
          </p>
          <p className="privacy-page__updated">
            Last updated <time dateTime={UPDATED}>{updated}</time>
          </p>
        </header>

        <section className="privacy-page__short" aria-labelledby="privacy-short">
          <h2 id="privacy-short">In short</h2>
          <ul>
            <li>No cookies, no advertising, no analytics companies.</li>
            <li>We count visits as daily totals that can’t be traced back to anyone, and not at all if your browser asks not to be tracked.</li>
            {VIMEO_FILM && <li>The video on the homepage is played by Vimeo, with its tracking switched off.</li>}
            <li>The people who edit the site sign in with Google. We use their name and address only to let them in.</li>
          </ul>
        </section>

        <div className="privacy-page__body">
          <section aria-labelledby="privacy-who">
            <h2 id="privacy-who">Who we are</h2>
            <p>
              {WHO} Questions about this page, or about anything below, go to{' '}
              <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
            </p>
          </section>

          <section aria-labelledby="privacy-reading">
            <h2 id="privacy-reading">Reading the site</h2>
            <p>
              To see how the site is used, it counts. For each day it keeps totals: how many pages were viewed and which ones, how many visits
              began, which website a visit came from (only the name of the site, like <em>google.com</em>, never the page), whether the site was
              shown in its phone, tablet or laptop layout, which country a visit came from,{(PAPERS || PARTS.publications?.on) && ' which papers were downloaded,'} and which websites
              people followed a link to.
            </p>
            <p>
              That is all. No cookie, no identifier and no IP address is kept, so two page views can’t be connected to each other or to you. The
              country is worked out by our host for each request; only the country is kept, never the address it came from. If your browser
              sends <em>Do Not Track</em> or <em>Global Privacy Control</em>, nothing is counted at all. After 400 days the totals of a
              day are added to those of its year, and deleted.
            </p>
          </section>

          <section aria-labelledby="privacy-browser">
            <h2 id="privacy-browser">What stays in your browser</h2>
            <p>
              A few conveniences are remembered by your own browser and never sent to us: the items you tick in a toolbox checklist, so they are
              still ticked when you come back{UNTIL_TAB_CLOSES && `; and, until you close the tab, ${UNTIL_TAB_CLOSES}`}. You can clear them at any time by clearing this site’s data in your browser.
            </p>
            <p>The site’s fonts, images and {VIMEO_FILM && 'other '}videos are served from the site itself, so reading it doesn’t contact anyone else.</p>
          </section>

          {VIMEO_FILM && <section aria-labelledby="privacy-vimeo">
            <h2 id="privacy-vimeo">The video on the homepage</h2>
            <p>
              The film on the homepage is played by Vimeo’s player, embedded with its “do not track” setting, which tells Vimeo not to set
              cookies or record your viewing in its statistics. To show the video, your browser still connects to Vimeo, which then sees your IP
              address and browser, as any website you visit does. Vimeo’s own{' '}
              <Out href="https://vimeo.com/privacy">privacy policy</Out> applies to that.
            </p>
          </section>}

          <section aria-labelledby="privacy-host">
            <h2 id="privacy-host">Our host</h2>
            <p>
              The site is served by Netlify. Like every web host, Netlify receives your IP address and browser details in order to send you the
              pages, and may keep them for a short time in its logs to run the service and keep it secure. We don’t use those logs to count or
              recognise visitors. See <Out href="https://www.netlify.com/privacy/">Netlify’s privacy policy</Out>.
            </p>
          </section>

          <section aria-labelledby="privacy-email">
            <h2 id="privacy-email">Writing to us</h2>
            <p>
              If you email us, we use your message and address to answer you, and for nothing else. Ask us to delete the conversation and we
              will.
            </p>
          </section>

          {KINDS.length > 0 && <section aria-labelledby="privacy-sending">
            <h2 id="privacy-sending">If you send us a {inWords(KINDS.map((k) => k.one), 'or')}</h2>
            <p>
              What you fill in is kept privately on our host, where only the site’s editors can read it. {SHOWN.length > 0 && 'They put it on the site, possibly after correcting it, or turn it down. Either way the copy that waited is then deleted, and so is anything nobody dealt with within a year.'}
            </p>
            {REMARK && (
              <p>
                A {REMARK.one} about a page never comes on the site. The editors use it to look at the page again, and then delete it, within a year at the
                latest. Your e-mail address is optional: we use it only to write back to you, and delete it together with the {REMARK.one}.
              </p>
            )}
            {SHOWN.length > 0 && <p>
              {REACHED.length + PASSED_ON.length < SHOWN.length && `Your e-mail address is optional${REACHED.length ? `, except with a ${inWords([...REACHED, ...PASSED_ON].map((k) => k.one), 'or')}` : ''}. `}We use it to write to you about what you sent, never show it on the site, and delete it together
              with the waiting copy. If you ask us to write when it is on the site{ANSWERED && ' or someone answers it'}, we keep the address for
              that until {ANSWERED ? 'at most a year after it went on the site' : 'we have'}, or until you tell us to stop.
              What is on the site is public{PUBLIC_SOURCE && ', and so is its history in the site’s source'}. If you want something of yours corrected or taken off, write to us.
            </p>}
            {REACHED.length > 0 && (
              <p>
                With a {inWords(REACHED.map((k) => k.one), 'or')} we need your address, to pass on what others write to you about it. We keep it until two
                weeks after the day itself, or until you tell us to stop. A {inWords(PASSED_ON.map((k) => k.one), 'or')} never comes on the site: we
                send it, with your name and address, to whoever it is for, and then delete it.
              </p>
            )}
            <p>To stop floods of messages, our host counts how often one IP address sends something in a minute; we don’t see or keep that address.</p>
          </section>}

          <section aria-labelledby="privacy-editors">
            <h2 id="privacy-editors">If you edit the site</h2>
            <p>
              The people who maintain the site sign in to its editor with their Google account. When they do, Google tells the site their name,
              email address and profile picture, and that the address is verified. We ask Google for nothing else, and can’t see anything else
              in the account.
            </p>
            <p>That information is used only to:</p>
            <ul>
              <li>check that the address is one allowed to edit;</li>
              <li>put the editor’s name on the changes they make{PUBLIC_SOURCE && '. The site’s source is public, so that name is public too; the email address never is'};</li>
              <li>show the editor their own name and picture while they work.</li>
            </ul>
            <p>
              The sign-in itself is kept in the editor’s own browser, not in a cookie, and ends when they sign out, or after 30 days without use. The addresses of the people
              invited to edit are kept privately on our host for as long as they may edit, with a record of who invited or removed whom and
              when, so the editors can see who has access.
            </p>
            <p>
              We never sell or share this information, use it for advertising, or use it for anything other than the editor itself. The site’s
              use of information received from Google APIs adheres to the{' '}
              <Out href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</Out>, including
              its Limited Use requirements. An editor can remove the site’s access at any time under{' '}
              <Out href="https://myaccount.google.com/connections">Third-party connections</Out> in their Google account.
            </p>
          </section>

          <section aria-labelledby="privacy-rights">
            <h2 id="privacy-rights">Your rights</h2>
            <p>
              Under European privacy law you can ask what we hold about you, have it corrected or deleted, or object to how we use it. Write to{' '}
              <a href={`mailto:${CONTACT}`}>{CONTACT}</a>. {KINDS.length > 0 ? 'About visitors who sent us nothing there is nothing to look up' : 'For visitors there is nothing to look up'}: the counts above can’t be traced to anyone.
              If you are unhappy with how we handled your request, you can complain to {AUTHORITY.who}{' '}
              <Out href={AUTHORITY.url}>{AUTHORITY.name}</Out>.
            </p>
            <p>
              If this page changes, the date at the top changes with it.{CONTACT_PAGE && <> To get in touch about anything else, see <Inner to={CONTACT_PAGE}>Contact</Inner>.</>}
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
