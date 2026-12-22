/** CopyPanel.jsx — in Settings: the whole site as one download (lib/takeCopy.js). */
import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from './ui.jsx';
import { isStaleChunk } from '../lib/staleChunk.js';

export default function CopyPanel() {
  const [state, setState] = useState(null); // { busy, text } while it is made and after
  const take = async () => {
    setState({ busy: true, text: 'Reading the pages…' });
    try {
      const { takeCopy } = await import('../lib/takeCopy.js');
      const { blob, name, missing } = await takeCopy((done, all) => setState({ busy: true, text: done < all ? `Collecting files: ${done} of ${all}` : 'Putting it together…' }));
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement('a'), { href: url, download: name });
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      const few = missing.length === 1 ? 'One file couldn’t be fetched; the page names it.' : missing.length ? `${missing.length} files couldn’t be fetched; the page names them.` : '';
      setState({ busy: false, text: `Saved as ${name}. Unpack it and open “Open this”. ${few}` });
    } catch (e) {
      setState({ busy: false, text: isStaleChunk(e) ? 'The Studio was updated while this tab was open. Reload it, and try again.' : `That didn’t work: ${e?.message || e}` });
    }
  };
  return (
    <div className="st-set-row">
      <div className="st-set-text">
        <div className="st-set-label">Everything on the site, to keep</div>
        <div className="st-set-desc">
          One page with every text, which opens in any browser and prints as a book, and a folder with the pages and their pictures, videos and PDFs. It needs neither this site nor the Studio. Your unsaved
          changes are in it.
        </div>
        <div className="st-set-desc" role="status">
          {state?.text}
        </div>
      </div>
      <div className="st-set-control">
        <Button size="sm" icon={Download} onClick={take} disabled={state?.busy}>
          Download a copy
        </Button>
      </div>
    </div>
  );
}
