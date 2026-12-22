/**
 * /privacy — what the site knows about the people who read it and the
 * people who edit it. One tree for every width: a document, like
 * /publications.
 *
 * Every sentence here describes what the code does, so it changes when
 * the code does, not when the words want polishing: the beacon and its
 * totals (lib/visits.js, studio/server/visits.js, CLAUDE.md rule 8), the
 * Vimeo player (pages/home/VimeoSection.jsx), what is kept in the
 * browser (toolbox checklists, Navbar/ScrollSnap, useDownloadGuard), and
 * the Studio's Google sign-in (studio/server/gate.js, accounts.js). Change
 * one of those in a way a reader would care about, and change this page
 * and its date in the same commit. Google's OAuth consent screen links
 * here, so it must stay at this address.
 */
import React from 'react';
import useTransitionNavigate from '../../lib/hooks/useTransitionNavigate';
import { CONTACT_EMAIL } from '../../site.config.js';
import './privacy.css';

const UPDATED = '2026-12-07';
const CONTACT = CONTACT_EMAIL;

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
            Very little. Neoflix sets no cookies, shows no ads and doesn’t follow you around the web. That is why there is no cookie banner:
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
            <li>The video on the homepage is played by Vimeo, with its tracking switched off.</li>
            <li>The people who edit the site sign in with Google. We use their name and address only to let them in.</li>
          </ul>
        </section>

        <div className="privacy-page__body">
          <section aria-labelledby="privacy-who">
            <h2 id="privacy-who">Who we are</h2>
            <p>
              Neoflix is a toolbox for video recording and review in neonatal care, made at the Department of Neonatology of Leiden University
              Medical Center in the Netherlands. Questions about this page, or about anything below, go to{' '}
              <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
            </p>
          </section>

          <section aria-labelledby="privacy-reading">
            <h2 id="privacy-reading">Reading the site</h2>
            <p>
              To see how the site is used, it counts. For each day it keeps totals: how many pages were viewed and which ones, how many visits
              began, which website a visit came from (only the name of the site, like <em>google.com</em>, never the page), whether the site was
              shown in its phone, tablet or laptop layout, which country a visit came from, which papers were downloaded, and which websites
              people followed a link to.
            </p>
            <p>
              That is all. No cookie, no identifier and no IP address is kept, so two page views can’t be connected to each other or to you. The
              country is worked out by our host for each request; only the country is kept, never the address it came from. If your browser
              sends <em>Do Not Track</em> or <em>Global Privacy Control</em>, nothing is counted at all. Daily totals older than 400 days are
              deleted.
            </p>
          </section>

          <section aria-labelledby="privacy-browser">
            <h2 id="privacy-browser">What stays in your browser</h2>
            <p>
              A few conveniences are remembered by your own browser and never sent to us: the items you tick in a toolbox checklist, so they are
              still ticked when you come back; and, until you close the tab, where you were on the homepage and how often you just clicked the
              same download. You can clear them at any time by clearing this site’s data in your browser.
            </p>
            <p>The site’s fonts, images and other videos are served from the site itself, so reading it doesn’t contact anyone else.</p>
          </section>

          <section aria-labelledby="privacy-vimeo">
            <h2 id="privacy-vimeo">The video on the homepage</h2>
            <p>
              The film on the homepage is played by Vimeo’s player, embedded with its “do not track” setting, which tells Vimeo not to set
              cookies or record your viewing in its statistics. To show the video, your browser still connects to Vimeo, which then sees your IP
              address and browser, as any website you visit does. Vimeo’s own{' '}
              <Out href="https://vimeo.com/privacy">privacy policy</Out> applies to that.
            </p>
          </section>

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
              <li>put the editor’s name on the changes they make. The site’s source is public, so that name is public too; the email address never is;</li>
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
              <a href={`mailto:${CONTACT}`}>{CONTACT}</a>. For visitors there is nothing to look up: the counts above can’t be traced to anyone.
              If you are unhappy with how we handled your request, you can complain to the Dutch data protection authority, the{' '}
              <Out href="https://autoriteitpersoonsgegevens.nl/en">Autoriteit Persoonsgegevens</Out>.
            </p>
            <p>
              If this page changes, the date at the top changes with it. To get in touch about anything else, see <Inner to="/contact">Contact</Inner>.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
