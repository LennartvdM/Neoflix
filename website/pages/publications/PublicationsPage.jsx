/**
 * /publications — the collection: a masthead, the preface, the papers.
 *
 * One tree for every width (PublicationsIndex.jsx); it narrows from the
 * glass-and-sheet layout to a single sheet with a row of chips, and on
 * a phone the sheet is the page. The video backdrop is mounted at the
 * app level (BackdropProvider); the page tells it which section is in
 * view. Words: content.js. Facts: records.js.
 */
import React, { Suspense, lazy } from 'react';
import { sections, bundle } from './content';

const PublicationsIndex = lazy(() => import('./PublicationsIndex'));

export default function PublicationsPage() {
  return (
    <Suspense fallback={null}>
      <PublicationsIndex sections={sections} bundle={bundle} />
    </Suspense>
  );
}
