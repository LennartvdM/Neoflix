/**
 * InsideDialog.jsx — what a document holds besides what you see: shown before it
 * goes on the site (lib/ready.js, mayGo), or when someone asks about one that is
 * there (Files & media). core/insideFile.js does the looking, in the browser.
 */
import React, { useEffect, useRef, useState } from 'react';
import { ScanSearch } from 'lucide-react';
import { ui, useUi } from '../state/ui.js';
import { Button, Dialog } from './ui.jsx';
import '../styles/inside.css';

const MOST = 8;
const WIDE = 480; // pixels a picture is drawn at

/** The whole picture; what the document doesn't show of it is red. */
function Cropped({ picture }) {
  const at = useRef(null);
  const [broken, setBroken] = useState(false);
  useEffect(() => {
    let gone = false;
    createImageBitmap(new Blob([picture.bytes], { type: picture.type }))
      .then((bitmap) => {
        const el = at.current;
        if (!gone && el) {
          el.width = Math.min(WIDE, bitmap.width);
          el.height = Math.max(1, Math.round((bitmap.height * el.width) / bitmap.width));
          const ctx = el.getContext('2d');
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(bitmap, 0, 0, el.width, el.height);
        }
        bitmap.close();
      })
      .catch(() => !gone && setBroken(true));
    return () => {
      gone = true;
    };
  }, [picture]);
  if (broken) return null;
  const [l, t, r, b] = picture.cut.map((c) => `${c * 100}%`);
  return (
    <span className="st-inside-crop">
      <canvas ref={at} role="img" aria-label="A picture as it is in the file; what the document doesn’t show of it is red" />
      <i style={{ left: l, top: t, right: r, bottom: b }} />
    </span>
  );
}

export default function InsideDialog() {
  const live = useUi((s) => s.inside);
  const kept = useRef(live);
  if (live) kept.current = live; // still drawn while it closes
  const { name, found, author, closed, answer } = kept.current;
  const done = (yes) => {
    ui.set({ inside: null });
    answer?.(yes);
  };
  return (
    <Dialog
      open
      onClose={() => done(false)}
      title={answer ? 'There’s more in this file than you see' : 'What else is in it'}
      icon={ScanSearch}
      footer={
        answer ? (
          <>
            <Button onClick={() => done(false)}>Don’t add it</Button>
            <Button variant="primary" onClick={() => done(true)}>
              Add it as it is
            </Button>
          </>
        ) : (
          <Button variant="primary" onClick={() => done(false)}>
            Close
          </Button>
        )
      }
    >
      <div className="st-inside">
        {closed ? (
          <p>The Studio can’t look inside “{name}”: it is locked, or a kind of file it doesn’t know. Open it yourself and check for comments, hidden parts and cropped pictures.</p>
        ) : found.length ? (
          <p>Everyone who downloads “{name}” gets this too. Is there a patient, a colleague or a remark in it that shouldn’t be there?</p>
        ) : (
          <p>No comments, notes, hidden parts or cropped pictures found in “{name}”.</p>
        )}
        {found.length > 0 && (
          <ul>
            {found.map((f) => {
              const shown = f.pictures.filter((p) => p.bytes);
              return (
                <li key={f.what}>
                  <strong>{f.title}</strong>
                  {f.where && <small>{f.where}</small>}
                  {f.quotes.map((q, i) => (
                    <q key={i}>{q}</q>
                  ))}
                  {shown.length > 0 && <small>What is red doesn’t show in the document.</small>}
                  {shown.length > 0 && (
                    <div className="st-inside-crops">
                      {shown.slice(0, MOST).map((p, i) => (
                        <Cropped key={i} picture={p} />
                      ))}
                    </div>
                  )}
                  {f.what === 'crop' && f.count > Math.min(shown.length, MOST) && <small>{shown.length ? `And ${f.count - Math.min(shown.length, MOST)} more.` : 'The Studio can’t draw this kind of picture.'}</small>}
                  <span>{f.how}</span>
                </li>
              );
            })}
          </ul>
        )}
        {author && <p className="st-inside-author">The file names {author} as its author.</p>}
      </div>
    </Dialog>
  );
}
