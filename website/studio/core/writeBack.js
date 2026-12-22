/**
 * writeBack.js — the words of the message to someone who asked to hear about
 * what they sent in. An editor sends it from their own mail.
 */
import { answersTo, kindById, pageKindOf } from '../../shared/contributions.js';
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
  if (more) lines.push(`We write again when someone ${answers.length ? 'else ' : ''}answers it. If you would rather not hear about that, tell us and we delete your address.`);
  lines.push(from ? `Kind regards,\n${from}` : 'Kind regards,');
  return { subject: `Your ${kind.one} on ${siteName}`, body: lines.join('\n\n') };
}
