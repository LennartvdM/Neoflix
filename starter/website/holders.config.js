/**
 * holders.config.js — who holds the parts of this site that no computer
 * can check: the domain, the hosting account, the Google sign-in client,
 * and who looks after the Studio's code. Written down by a person.
 *
 * Read by the Studio's page "Who holds what" and by
 * scripts/moving-out.mjs. Both show these as stated, with the date, never
 * as checked. MOVING-OUT.md says when to change them.
 *
 * All of it is public. No e-mail addresses, no names of people, no
 * account numbers: only 'owner' or 'other'. Like site.config.js it is
 * plain data without imports.
 */

/**
 * The GitHub account (a person's or an organisation's) that belongs to the
 * site's owner, e.g. 'the-hospital'. null: nobody has written it down, so
 * whether the repository is in the owner's hands can't be said.
 */
export const OWNER_GITHUB = null;

/**
 * For each part: null (nobody has written it down), or
 *   { holder: 'owner', on: '2027-01-31' }   the site's owner holds it
 *   { holder: 'other', on: '2027-01-31' }   someone else holds it for them
 * `on` is the day it was last looked at.
 */
export const STATED = {
  domain: null, // the account at the registrar
  hosting: null, // the Netlify team, and with it every setting and the list of admins
  google: null, // the Google Cloud project with the sign-in client
  updates: null, // who looks after the Studio's code
};
