/**
 * Say.jsx — a sentence of say.js with something in it that isn't text:
 *
 *   <Say text="Write to {mail}, or see <a>the page</a>." mail={<Mail />} a={(words) => <a href="/x">{words}</a>} />
 *
 * so a translation can put the link where its language wants it.
 */
import React from 'react';
import { say } from './say.js';

export default function Say({ text, ...with_ }) {
  return say(text)
    .split(/(\{\w+\}|<\w+>[^<]*<\/\w+>)/)
    .map((part, i) => {
      const name = part.match(/^[{<](\w+)[}>]/)?.[1];
      if (!name || !(name in with_)) return part;
      const what = with_[name];
      return <React.Fragment key={i}>{typeof what === 'function' ? what(part.replace(/^<\w+>|<\/\w+>$/g, '')) : what}</React.Fragment>;
    });
}
