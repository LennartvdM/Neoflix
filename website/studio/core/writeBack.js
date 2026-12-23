/**
 * writeBack.js — the words of the messages an editor sends, from their own mail,
 * about what was sent in: to someone who asked to hear about theirs, and to the
 * one a request is for (`passedOn` in site.contributions.js).
 */
import { answersTo, bylineOf, kindById, pageKindOf } from '../../shared/contributions.js';
import { CONTRIBUTIONS } from '../../site.contributions.js';

/** What it is called: its title, or, for an answer, 'the answer from Dravna'. */
export const nameOf = (kind, item) => (kind.answers ? `the ${kind.one} from ${item[kind.title]}` : `“${item[kind.title]}”`);

/** The message to them: { subject, body }. */
export function letter({ kind: id, item, onSite, answers }, { from, siteName, siteUrl }, all = CONTRIBUTIONS) {
  const kind = kindById(id, all);
  const link = (x) => `${siteUrl}${kindById(pageKindOf(kind), all).at}#${x.id}`;
  const more = answersTo(id, all);
  const what = kind.answers ? `Your ${kind.one}` : `Your ${kind.one} ${nameOf(kind, item)}`;
  const lines = ['Hello,'];
  if (onSite) lines.push(`${what} is on ${siteName} now. Thank you for sharing it.\n${link(item)}`);
  for (const [i, a] of answers.entries()) lines.push(`${i ? 'And by' : onSite ? 'It was answered too, by' : `${what} was answered by`} ${a[more.title]}:\n${link(a)}`);
  if (more?.passedOn) lines.push(`When someone sends a ${more.one} about it, we pass it on to you, and you answer them yourself. If it changes or is called off, tell us.`);
  else if (more) lines.push(`We write again when someone ${answers.length ? 'else ' : ''}answers it. If you would rather not hear about that, tell us and we delete your address.`);
  lines.push(from ? `Kind regards,\n${from}` : 'Kind regards,');
  return { subject: `Your ${kind.one} on ${siteName}`, body: lines.join('\n\n') };
}

/** Passing on a request to whoever sent in what it is about, `over`: { subject, body }. */
export function passOn({ kind: id, item, email }, over, { from, siteName, siteUrl }, all = CONTRIBUTIONS) {
  const kind = kindById(id, all);
  const page = kindById(pageKindOf(kind), all);
  return {
    subject: `A ${kind.one} about your ${page.one} on ${siteName}`,
    body: [
      'Hello,',
      `Someone sent a ${kind.one} through ${siteName} about your ${page.one} “${over[page.title]}”:\n${siteUrl}${page.at}#${over.id}`,
      bylineOf(kind, item).join(', ') + (email ? `\n${email}` : ''),
      kind.fields.filter((f) => !f.byline && item[f.at]).map((f) => item[f.at]).join('\n\n'),
      'Would you answer them yourself, also when the answer is no? They are waiting to hear from you.',
      from ? `Kind regards,\n${from}` : 'Kind regards,',
    ].filter(Boolean).join('\n\n'),
  };
}

/** The address that opens a message in someone's own mail program. */
export const mailto = (to, { subject, body }) => `mailto:${encodeURIComponent(to).replace(/%40/g, '@')}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;
