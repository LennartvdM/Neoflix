/**
 * say.js — the sentences the site brings itself (buttons, forms, the privacy
 * page), in the language the site is written in: SITE_LANG in site.config.js.
 *
 * The code says them in English, `say('Search the toolbox')`, and
 * languages/<code>.js has the translation under that same sentence. One that
 * isn't there stays English, so nothing breaks when a sentence changes; the
 * test (studio/test/languages.test.mjs) names it. `{n}` in a sentence is filled in from the
 * second argument. A sentence with a link or emphasis in it: Say.jsx.
 *
 * What a site says itself, in its own files, isn't here: the owner writes that.
 * The build and the server read this too: no browser, no Vite. A new language:
 * its file, a line below, and `options` of SITE_LANG in site.pages.js.
 */
import * as site from '../site.config.js';
import { nl } from './languages/nl.js';

/** 'en', 'nl'; a site from before there was a choice is in English. */
export const LANG = site.SITE_LANG || 'en';
/** How days and months are written. */
export const LOCALE = LANG === 'en' ? 'en-GB' : LANG;

// Written so that the build leaves out the languages this site isn't in.
const WORDS = site.SITE_LANG === 'nl' ? nl : {};

export const say = (text, fill) => fillIn(WORDS[text] ?? text, fill);

export const fillIn = (text, fill) => (fill ? text.replace(/\{(\w+)\}/g, (all, k) => (k in fill ? fill[k] : all)) : text);

/** '1 page', '3 pages': `one` and `many` are sentences with {n} in them. */
export const sayCount = (n, one, many) => say(n === 1 ? one : many, { n });

/** A day ('2026-12-23') the way this language writes it; `how` as Intl.DateTimeFormat has it. */
export const sayDay = (day, how = { day: 'numeric', month: 'long', year: 'numeric' }) => new Intl.DateTimeFormat(LOCALE, { ...how, timeZone: 'UTC' }).format(new Date(`${day}T12:00:00Z`));
