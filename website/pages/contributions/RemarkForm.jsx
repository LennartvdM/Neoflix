/** The form for a remark about a toolbox page (toolbox/RemarkLine.jsx), with the styles it shares with the other forms. */
import React, { useEffect, useRef } from 'react';
import ContributionForm from './ContributionForm.jsx';
import { say } from '../../shared/say.js';
import './contributions.css';

export default function RemarkForm({ kind, page, onPrivacy }) {
  const root = useRef(null);
  useEffect(() => {
    root.current?.querySelector('textarea')?.focus();
  }, []);
  return (
    <div className="contributions" ref={root}>
      <div className="contribution__reply">
        <ContributionForm kind={kind} page={page} onPrivacy={onPrivacy} thanks={say('Thank you. The editors of this site will read it.')} />
      </div>
    </div>
  );
}
