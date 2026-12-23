/**
 * RemarkLine — under a page: a reader can say that something on it is
 * unclear, missing or not right. Only while the site takes remarks (the kind
 * with `onPages` in site.contributions.js); the form comes along when
 * someone opens it. The editors read it in the Studio, beside this page.
 */
import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { remarkKind } from '../../shared/contributions.js';
import useTransitionNavigate from '../../lib/hooks/useTransitionNavigate';
import { say } from '../../shared/say.js';

const RemarkForm = lazy(() => import('../contributions/RemarkForm'));
const KIND = remarkKind();

export default function RemarkLine({ slug }) {
  const [open, setOpen] = useState(false);
  const transitionNavigate = useTransitionNavigate();
  const button = useRef(null);
  const closed = useRef(false);
  useEffect(() => {
    if (!open && closed.current) button.current?.focus();
    closed.current = open;
  }, [open]);
  if (!KIND) return null;
  return (
    <section className="docs-remark" aria-label={say('Tell the editors about this page')}>
      <p>
        {say('Something unclear, missing or not right?')}{' '}
        <button ref={button} type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          {say(open ? 'Close' : 'Tell the editors')}
        </button>
      </p>
      {open && (
        <Suspense fallback={null}>
          <RemarkForm kind={KIND} page={slug} onPrivacy={() => transitionNavigate('/privacy')} />
        </Suspense>
      )}
    </section>
  );
}
