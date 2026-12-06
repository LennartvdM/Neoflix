// Netlify Function: the site's visitor numbers, counted without cookies.
// The site's beacon (website/lib/visits.js) posts here; ../visits.js adds it
// to the day's totals in Netlify Blobs and keeps nothing about the visitor
// (Netlify's location lookup gives a country; the address is never seen).
import { getStore } from '@netlify/blobs';
import { createVisits, VISIT_PATH } from '../visits.js';

export default (req, context) =>
  createVisits({ store: getStore({ name: 'visits', consistency: 'strong' }) }).record(req, { country: context?.geo?.country?.code ?? null });

export const config = { path: VISIT_PATH };
