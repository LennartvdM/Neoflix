/**
 * compileCtx.js — what the docs compiler needs to know about the version
 * she is looking at, to compile one page of it: which pages exist (so a
 * link is drawn as a link to a page), which pictures exist, and where a
 * picture can be shown from (this version's file, or the upload she hasn't
 * saved yet — never the built site's /docs-assets/).
 *
 * Shared by the two places the Studio draws a page the way the toolbox
 * does: the preview beside the editor (Preview.jsx) and the small copy of
 * a page that appears when the mouse rests on it in the tree (TreePeek.jsx).
 */
import { useMemo } from 'react';
import { useFiles, assetUrl } from '../state/workspace.js';
import { usePagesIndex } from '../state/pages.js';
import { STUDIO } from '../config.js';

export function useCompileCtx() {
  const files = useFiles();
  const pages = usePagesIndex((s) => s.pages);
  return useMemo(() => {
    const prefix = `${STUDIO.assetsDir}/`;
    const assetMap = new Map(files.filter((f) => f.path.startsWith(prefix)).map((f) => [f.path.slice(prefix.length), f.path.slice(prefix.length)]));
    const pageSlugs = new Set(Object.values(pages).map((p) => p.slug));
    return { assetMap, pageSlugs, assetUrl: (name) => assetUrl(prefix + name) };
  }, [files, pages]);
}
