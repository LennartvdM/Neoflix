// Netlify Function: Google sign-in for the Studio, the gate that does its
// GitHub work, and the editors' view of the visitor numbers. All the logic,
// and why, is in ../gate.js (and ../visits.js); STUDIO.md ("Sign in with
// Google") lists the environment variables it reads.
import { getStore } from '@netlify/blobs';
import { createGate } from '../gate.js';
import { createVisits } from '../visits.js';

// The visitor numbers live in Netlify Blobs; the store is opened per request.
const gate = createGate({ env: process.env, visits: () => createVisits({ store: getStore({ name: 'visits', consistency: 'strong' }) }) });

export default (req) => gate.handle(req);

export const config = {
  path: ['/studio-api/google/*', '/studio-api/gate/*', '/studio-api/visits'],
};
