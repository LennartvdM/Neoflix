// Netlify Function: takes what visitors send in through a form on the site
// (website/site.contributions.js) and keeps it for the editors, who read it
// in the Studio. All the logic is in ../contributions.js. Netlify counts
// how often one address posts and stops it past the limit; the site never
// sees that address.
import { getStore } from '@netlify/blobs';
import { createContributions } from '../contributions.js';

export default (req) => createContributions({ store: getStore({ name: 'contributions', consistency: 'strong' }) }).send(req);

export const config = {
  path: '/api/contribute',
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
