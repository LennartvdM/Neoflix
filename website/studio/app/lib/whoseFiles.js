/** whoseFiles.js — core/whose.js in the workspace: read, write, and as a sheet. */
import { useEffect, useState } from 'react';
import { STUDIO } from '../config.js';
import { listFiles, peekText, readText, readVersion, useWs, writeText } from '../state/workspace.js';
import { readWhose, WHOSE_FILE, whoseSheet, writeWhose } from '../../core/whose.js';

export const loadWhose = async () => (listFiles().some((f) => f.path === WHOSE_FILE) ? readWhose(await readText(WHOSE_FILE).catch(() => '')) : {});

/** What is written down for every file, or null while it is read. */
export function useWhose() {
  const draft = useWs((s) => s.drafts[WHOSE_FILE]);
  const rev = useWs((s) => s.rev);
  const branch = useWs((s) => s.branch);
  const [all, setAll] = useState(() => (peekText(WHOSE_FILE) === undefined ? null : readWhose(peekText(WHOSE_FILE))));
  useEffect(() => {
    let live = true;
    loadWhose().then((r) => live && setAll(r));
    return () => {
      live = false;
    };
  }, [draft, rev, branch]);
  return all;
}

let last = Promise.resolve(); // one after the other: each starts from what the one before it wrote
/** Write down something about one file. What is there about files that are gone goes. */
export function setWhose(name, change, size) {
  last = last.catch(() => {}).then(async () => {
    const { text, baseSha } = await readVersion(WHOSE_FILE);
    const all = readWhose(text);
    const prefix = `${STUDIO.assetsDir}/`;
    const there = new Set(listFiles().map((f) => f.path).filter((p) => p.startsWith(prefix)).map((p) => p.slice(prefix.length)));
    const now = new Date();
    const on = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((x) => String(x).padStart(2, '0')).join('-');
    const kept = Object.fromEntries(Object.entries(all).filter(([n]) => there.has(n)));
    await writeText(WHOSE_FILE, writeWhose({ ...kept, [name]: { ...all[name], ...change, size: size || 0, on } }), { baseSha });
  });
  return last;
}

/** → { blob, name } */
export async function whoseList(all, files) {
  const { workbook } = await import('../../core/xlsx.js');
  const bytes = await workbook(whoseSheet(all, files, STUDIO.siteHost));
  return { blob: new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), name: `files-${STUDIO.siteHost}.xlsx` };
}
