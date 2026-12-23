/**
 * /publications — the collection: a masthead, the preface, the papers.
 *
 * One tree for every width (PublicationsIndex.jsx); below 1100px the
 * glass contents become a row of chips, and on a phone the cards run
 * nearly edge to edge. The video backdrop is mounted at the
 * app level (BackdropProvider); the page tells it which section is in
 * view. Words: content.js. Facts: records.js.
 */
import React, { Suspense, lazy } from 'react';
import { sections, bundle } from './sections';

const PublicationsIndex = lazy(() => import('./PublicationsIndex'));

export default function PublicationsPage() {
  return (
    <Suspense fallback={null}>
      <PublicationsIndex sections={sections} bundle={bundle} />
    </Suspense>
  );
}
