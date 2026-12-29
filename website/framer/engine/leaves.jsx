/**
 * In place of travelling/Page.jsx. In Framer the pages under the story are Framer's own (made there, out of its CMS), so opening one is going
 * to its address, and to the part of it that was asked for. The story has put `?read=<slug>` in the history for it: that stop becomes the page, so that Back is the film again.
 */
import { useEffect } from 'react';
import { CONTENTS_PAGE } from '../../travelling/site.js';
import { anchorOf } from './anchors.js';
export default function Leaves({ slug, anchor }) {
  useEffect(() => {
    if (!slug) return;
    const at = slug === CONTENTS_PAGE ? null : anchorOf(slug, anchor);
    window.location.replace((slug === CONTENTS_PAGE ? '/questions' : `/questions/${slug}`) + (at ? `#${at}` : ''));
  }, [slug, anchor]);
  return null;
}
