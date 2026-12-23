/**
 * writeBack.js — the words of the messages an editor sends, from their own mail,
 * about what was sent in: to someone who asked to hear about theirs, and to the
 * one a request is for (`passedOn` in site.contributions.js).
 */
import { answersTo, bylineOf, kindById, pageKindOf } from '../../shared/contributions.js';
import { say } from '../../shared/say.js';
import { CONTRIBUTIONS } from '../../site.contributions.js';

/** What it is called: its title, or, for an answer, 'the answer from Dravna'. */
export const nameOf = (kind, item) => (kind.answers ? `the ${kind.one} from ${item[kind.title]}` : `“${item[kind.title]}”`);

export const goodbye = (from) => (from ? `${say('Kind regards,')}\n${from}` : say('Kind regards,'));

/** The message to them: { subject, body }, in the site's language (shared/say.js). */
export function letter({ kind: id, item, onSite, answers }, { from, siteName: site, siteUrl }, all = CONTRIBUTIONS) {
  const kind = kindById(id, all);
  const link = (x) => `${siteUrl}${kindById(pageKindOf(kind), all).at}#${x.id}`;
  const more = answersTo(id, all);
  const one = say('Your {thing}', { thing: say(kind.one) });
  const what = kind.answers ? one : `${one} “${item[kind.title]}”`;
  const lines = [say('Hello,')];
  if (onSite) lines.push(`${say('{what} is on {site} now. Thank you for sharing it.', { what, site })}\n${link(item)}`);
  for (const [i, a] of answers.entries()) lines.push(`${say(i ? 'And by {who}:' : onSite ? 'It was answered too, by {who}:' : '{what} was answered by {who}:', { what, who: a[more.title] })}\n${link(a)}`);
  if (more?.passedOn) lines.push(say('When someone sends a {thing} about it, we pass it on to you, and you answer them yourself. If it changes or is called off, tell us.', { thing: say(more.one) }));
  else if (more) lines.push(`${say(answers.length ? 'We write again when someone else answers it.' : 'We write again when someone answers it.')} ${say('If you would rather not hear about that, tell us and we delete your address.')}`);
  lines.push(goodbye(from));
  return { subject: say('{what} on {site}', { what: one, site }), body: lines.join('\n\n') };
}

/** Passing on a request to whoever sent in what it is about, `over`: { subject, body }. */
export function passOn({ kind: id, item, email }, over, { from, siteName: site, siteUrl }, all = CONTRIBUTIONS) {
  const kind = kindById(id, all);
  const page = kindById(pageKindOf(kind), all);
  const things = { thing: say(kind.one), page: say(page.one), site };
  return {
    subject: say('A {thing} about your {page} on {site}', things),
    body: [
      say('Hello,'),
      `${say('Someone sent a {thing} through {site} about your {page} “{title}”:', { ...things, title: over[page.title] })}\n${siteUrl}${page.at}#${over.id}`,
      bylineOf(kind, item).join(', ') + (email ? `\n${email}` : ''),
      kind.fields.filter((f) => !f.byline && item[f.at]).map((f) => item[f.at]).join('\n\n'),
      say('Would you answer them yourself, also when the answer is no? They are waiting to hear from you.'),
      goodbye(from),
    ].filter(Boolean).join('\n\n'),
  };
}

/** The address that opens a message in someone's own mail program. */
export const mailto = (to, { subject, body }) => `mailto:${encodeURIComponent(to).replace(/%40/g, '@')}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;
