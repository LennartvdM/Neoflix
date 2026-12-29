/**
 * In place of travelling/Page.jsx. In Framer the pages under the story are Framer's own (made there, out of its CMS), so opening one is going
 * to its address. The story has put `?read=<slug>` in the history for it: that stop becomes the page, so that Back is the film again.
 */
import { useEffect } from 'react';
import { CONTENTS_PAGE } from '../../travelling/site.js';
export default function Leaves({ slug, anchor }) {
  useEffect(() => {
    if (slug) window.location.replace((slug === CONTENTS_PAGE ? '/questions' : `/questions/${slug}`) + (anchor ? `#${anchor}` : ''));
  }, [slug, anchor]);
  return null;
}
