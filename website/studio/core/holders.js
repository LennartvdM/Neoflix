/**
 * holders.js — who holds each part of the site, in plain words, for the
 * Studio's page "Who holds what" (app/views/Holders.jsx).
 *
 * In: what the server checked (server/holders.js, or null when there is no
 * server to ask) and what someone wrote down (website/holders.config.js).
 * Out: one entry per part, with `state` ('owner' | 'other' | 'unknown') and
 * a list of sentences that each say how they are known:
 *
 *   'checked'  asked of GitHub or this site's server just now
 *   'stated'   written down by a person, with the date
 *   'unknown'  neither
 *
 * The rule here: a statement is never passed off as a check, and where
 * there is neither, it says so. Pure; test/holders.test.mjs.
 */
const day = (iso) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));
const same = (a, b) => !!a && !!b && a.toLowerCase() === b.toLowerCase();

/** A usable statement, or null: anything half-filled counts as not written down. */
export function statement(s) {
  return s && (s.holder === 'owner' || s.holder === 'other') && /^\d{4}-\d\d-\d\d$/.test(s.on || '') && !Number.isNaN(Date.parse(s.on)) ? s : null;
}

function stated(s, what) {
  const ok = statement(s);
  if (!ok) return { state: 'unknown', says: [{ how: 'unknown', text: `Nobody has written down who holds ${what}, and it can’t be checked from here.` }] };
  return { state: ok.holder, says: [{ how: 'stated', text: `${ok.holder === 'owner' ? 'The owner holds' : 'Someone else holds'} ${what}. Written down on ${day(ok.on)}.` }] };
}

/** Is this GitHub account the owner's? The account is checked; whose it is, someone wrote down. */
function whose(login, ownerGithub) {
  if (!ownerGithub) return { state: 'unknown', says: { how: 'unknown', text: 'Whether that account is the owner’s hasn’t been written down.' } };
  if (same(login, ownerGithub)) return { state: 'owner', says: { how: 'stated', text: 'That account is written down as the owner’s.' } };
  return { state: 'other', says: { how: 'stated', text: `The owner’s account is written down as ${ownerGithub}, so this is someone else’s.` } };
}

const kindOf = (a) => (a.type === 'organization' ? 'the GitHub organisation' : 'the GitHub account');

export function describeHolders({ facts = null, stated: said = {}, ownerGithub = null, githubSignIn = false, now = Date.now() }) {
  const noServer = { how: 'unknown', text: 'This is checked on the live site; this copy of the Studio has no server to ask.' };

  // --- repository
  const repository = { state: 'unknown', says: [] };
  const r = facts?.repository;
  if (!facts) repository.says.push(noServer);
  else if (!r.ok || !r.owner) repository.says.push({ how: 'unknown', text: `GitHub didn’t show the repository ${facts.configured}${r.status ? ` (answer ${r.status})` : ''}, so its holder can’t be said.` });
  else {
    const w = whose(r.owner.login, ownerGithub);
    repository.state = w.state;
    repository.says.push({ how: 'checked', text: `${r.name} belongs to ${kindOf(r.owner)} ${r.owner.login}.` }, w.says);
    if (!same(r.name, facts.configured)) repository.says.push({ how: 'checked', alert: true, text: `The site still looks for it at ${facts.configured}, its old address. That works only as long as GitHub forwards it.` });
  }

  // --- the credential
  const credential = { state: 'unknown', says: [] };
  const c = facts?.credential;
  if (!facts) credential.says.push(noServer);
  else if (!c.kind) credential.says.push({ how: 'checked', text: 'The server has neither a GitHub App nor a token, so editors sign in with their own GitHub accounts.' });
  else {
    const name = c.kind === 'app' ? 'a GitHub App' : 'a personal token';
    const lasts = c.kind === 'app' ? ', which has no end date' : '';
    if (c.owner) {
      const w = whose(c.owner.login, ownerGithub);
      credential.state = w.state;
      credential.says.push({ how: 'checked', text: `The server works with ${name} of ${kindOf(c.owner)} ${c.owner.login}${lasts}.` }, w.says);
    } else credential.says.push({ how: 'checked', text: `The server works with ${name}${lasts}.` }, { how: 'unknown', text: 'GitHub didn’t say whose it is.' });
    if (c.kind === 'token' && c.expires) {
      const left = Math.ceil((Date.parse(c.expires) - now) / 86400000);
      credential.says.push({ how: 'checked', alert: left <= 30, text: left > 0 ? `The token stops working on ${day(c.expires)}${left <= 60 ? `, in ${left} ${left === 1 ? 'day' : 'days'}` : ''}. After that nobody signed in with Google can save.` : `The token stopped working on ${day(c.expires)}.` });
    } else if (c.kind === 'token') credential.says.push({ how: 'unknown', text: 'GitHub gave no end date for the token.' });
  }
  if (githubSignIn) credential.says.push({ how: 'unknown', text: 'Signing in with GitHub is switched on too. That uses a separate GitHub OAuth App, and whose it is can’t be checked from here.' });

  // --- hosting, and what hangs on it
  const hosting = stated(said.hosting, 'the Netlify account');
  if (facts?.onNetlify) hosting.says.unshift({ how: 'checked', text: 'The site’s server runs at Netlify.' });

  const google = stated(said.google, 'the Google project');
  if (facts) {
    const s = facts.settings;
    const both = s.STUDIO_GOOGLE_CLIENT_ID === 'set' && s.STUDIO_GOOGLE_CLIENT_SECRET === 'set';
    google.says.unshift({ how: 'checked', text: both ? 'The client’s ID and secret are both filled in at Netlify.' : 'The client’s ID or secret isn’t filled in at Netlify, so signing in with Google is off.' });
  }

  const boss = statement(said.hosting);
  const admins = {
    state: boss ? boss.holder : 'unknown',
    says: [boss ? { how: 'stated', text: `The list of admins is a setting at Netlify, so ${boss.holder === 'owner' ? 'the owner' : 'someone else'} decides, as whoever holds the hosting does.` } : { how: 'unknown', text: 'The list of admins is a setting at Netlify, so whoever holds the hosting decides. Who that is hasn’t been written down.' }],
  };
  if (facts) {
    const n = (k, one, many) => `${k} ${k === 1 ? one : many}`;
    admins.says.unshift({ how: 'checked', text: `${n(facts.admins, 'admin', 'admins')}${facts.moderators == null ? '' : ` and ${n(facts.moderators, 'moderator', 'moderators')}`} can sign in with Google. Settings, under People, shows who.` });
  }

  const carer = statement(said.updates);
  const updates = carer
    ? { state: carer.holder, says: [{ how: 'stated', text: `${carer.holder === 'owner' ? 'The owner, or someone they asked,' : 'Someone else'} looks after the Studio’s code. Written down on ${day(carer.on)}.` }] }
    : { state: 'unknown', says: [{ how: 'unknown', text: 'Nobody has written down who looks after the Studio’s code.' }] };
  updates.says.push({ how: 'unknown', text: 'The Studio has no licence yet. That is still to be decided.' });

  return [
    {
      id: 'domain',
      title: 'Domain',
      what: 'The site’s address, rented by the year from a registrar. Whoever holds that account decides where the address leads.',
      ...stated(said.domain, 'the account at the registrar'),
      move: 'The registrar moves it to an account in the owner’s name. The site stays up, as long as the name servers are left as they are.',
    },
    {
      id: 'repository',
      title: 'Repository',
      what: 'Every word, picture and version of the site, with the Studio’s code and the comments. It is kept at GitHub.',
      ...repository,
      move: 'The holder transfers it at GitHub and the owner accepts within a day. History, change requests and comments come along. The owner’s GitHub App has to work first.',
    },
    {
      id: 'hosting',
      title: 'Hosting',
      what: 'The Netlify account that builds the site, serves it and keeps its settings, visitor numbers, diary and moderators.',
      ...hosting,
      move: 'The holder transfers the project to the owner’s Netlify team. If Netlify also runs the domain’s DNS, that is a second transfer.',
    },
    {
      id: 'google',
      title: 'Google sign-in',
      what: 'The registration at Google that makes “Continue with Google” work. It gives no access to anyone’s mail or files.',
      ...google,
      move: 'The owner makes a client in a Google project of their own, and its ID and secret replace the old ones at Netlify. Everyone stays signed in.',
    },
    {
      id: 'credential',
      title: 'GitHub App or token',
      what: 'What the Studio’s server uses to save at GitHub for people without a GitHub account.',
      ...credential,
      move: 'The owner makes a GitHub App of their own, and its number and key replace the old ones at Netlify.',
    },
    {
      id: 'admins',
      title: 'Admins',
      what: 'The people who can edit and publish, and invite moderators.',
      ...admins,
      move: 'With the hosting in the owner’s hands, the owner changes the list at Netlify. Add the new admin and let them sign in before taking anyone off.',
    },
    {
      id: 'updates',
      title: 'Updates to the Studio',
      what: 'Improvements and repairs to the Studio itself. Its code is in the site’s own repository, so the site keeps working without them.',
      ...updates,
      move: 'Nothing has to be moved. The owner decides who may change the code, by giving or taking away access to the repository.',
    },
  ];
}

/** The settings at Netlify, by what they are for; the App and the token are each other's alternative. */
export function describeSettings(settings) {
  const token = settings.STUDIO_GITHUB_TOKEN !== 'missing';
  return Object.entries(settings)
    .filter(([k]) => (token ? !k.startsWith('STUDIO_GITHUB_APP') : k !== 'STUDIO_GITHUB_TOKEN'))
    .map(([name, state]) => ({ name, state, text: state === 'set' ? 'filled in' : state === 'unusable' ? 'filled in, but not usable' : 'missing' }));
}
