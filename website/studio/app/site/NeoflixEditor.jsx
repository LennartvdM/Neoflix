/**
 * NeoflixEditor.jsx — the /neoflix page (and /contact, its last section).
 *
 * The page is described in website/site.pages.js and drawn by the general
 * editor. Laptop and phone read the same `sections` array, so one edit
 * reaches both. What is added here: under each section, the homepage
 * sentence that opens it.
 */
import React, { useMemo } from 'react';
import { Link as LinkIcon } from 'lucide-react';
import { useJsFile } from './useJsFile.js';
import DescribedEditor from './DescribedEditor.jsx';

const HOME_STORY = 'website/pages/home/story/story.data.js';

export default function NeoflixEditor({ page }) {
  const story = useJsFile(HOME_STORY);
  const homeLinks = useMemo(() => {
    const map = {};
    for (const key of ['pressure', 'reflection'])
      for (const h of story.items(`STORIES.${key}.headlines`)) if (h?.sectionTarget) map[h.sectionTarget] = `${h.firstLine} ${h.secondLine}`.replace(/‑/g, '-');
    return map;
  }, [story]);
  const foot = (block, section) =>
    homeLinks[section?.id] && (
      <footer className="st-pair-foot">
        <LinkIcon size={13} /> The homepage sentence “{homeLinks[section.id]}” opens this section.
      </footer>
    );
  return <DescribedEditor page={page} extras={{ foot }} />;
}
