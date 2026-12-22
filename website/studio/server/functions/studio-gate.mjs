// Netlify Function: Google sign-in for the Studio, the gate that does its
// GitHub work, the editors' view of the visitor numbers and of Site
// health's diary, and the admins' list of who may sign in. All the logic,
// and why, is in ../gate.js (and ../visits.js, ../diary.js, ../accounts.js,
// ../holders.js, ../news.js); STUDIO.md ("Sign in with
// Google") lists the environment variables it reads.
import { getStore } from '@netlify/blobs';
import { createGate } from '../gate.js';
import { createVisits } from '../visits.js';
import { createDiary } from '../diary.js';
import { createContributions } from '../contributions.js';
import { createAccounts } from '../accounts.js';

// The visitor numbers and the diary live in Netlify Blobs; the stores are opened per request.
const gate = createGate({
  env: process.env,
  visits: () => createVisits({ store: getStore({ name: 'visits', consistency: 'strong' }) }),
  diary: () => createDiary({ store: getStore({ name: 'studio-diary', consistency: 'strong' }) }),
  // What visitors sent in (../contributions.js), until an editor puts it on its page or turns it down.
  contributions: () => createContributions({ store: getStore({ name: 'contributions', consistency: 'strong' }) }),
  // The moderators admins invited (accounts.js): who they are never goes into the public repository.
  accounts: () => createAccounts({ store: getStore({ name: 'studio-accounts', consistency: 'strong' }) }),
});

export default (req) => gate.handle(req);

export const config = {
  path: ['/studio-api/google/*', '/studio-api/gate/*', '/studio-api/visits', '/studio-api/diary', '/studio-api/contributions', '/studio-api/accounts', '/studio-api/holders', '/studio-api/news'],
};
