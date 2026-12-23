import React from 'react';
import { Check, X, TriangleAlert, Info } from 'lucide-react';
import useTransitionNavigate from '../../../lib/hooks/useTransitionNavigate';
import { assetUrl } from '../../../lib/utils/assetUrl';
import { isPageHref } from '../docsIndex';
import { say } from '../../../shared/say.js';

// A card's mark says what its colour means, so the meaning never rests on
// colour alone: a reader who can't tell red from green, or a black-and-white
// print, still gets the ✓ and the ✗. `says` is what a screen reader hears.
const MARKS = {
  check: { icon: Check, says: say('Yes') },
  cross: { icon: X, says: say('No') },
  warning: { icon: TriangleAlert, says: say('Careful') },
  info: { icon: Info, says: say('Note') },
};

// Cards: GitBook's card view, plus a colour and a mark per card (the
// Studio's addition; the palette is in docs.css, the names in
// shared/cardTones.js). A card with a target is one big link; a
// card without one is a panel of content whose own links work.
// `size="large"` is GitBook's large card: two to a row, room to read.
export default function Cards({ cards, size }) {
  if (!cards || !cards.length) return null;
  return (
    <div className="docs-cards" data-size={size === 'large' ? 'large' : undefined}>
      {cards.map((card, i) => (
        <Card key={i} card={card} />
      ))}
    </div>
  );
}

function Card({ card }) {
  const transitionNavigate = useTransitionNavigate();
  const mark = MARKS[card.mark];
  const inside = (
    <>
      {card.changed && <span className="docs-sr">{say('Changed')}: </span>}
      {card.src && <img src={assetUrl(card.src)} alt={card.alt || ''} className="docs-card-img" />}
      {mark && (
        <span className="docs-card-mark">
          <mark.icon size={14} strokeWidth={3} aria-hidden="true" />
          <span className="docs-sr">{mark.says}: </span>
        </span>
      )}
      <div className="docs-card-body" dangerouslySetInnerHTML={{ __html: card.body }} />
    </>
  );
  const tone = { 'data-changed': card.changed ? '' : undefined, 'data-color': card.color || undefined, 'data-mark': card.mark || undefined };

  if (!card.href) {
    // Links inside the card go through the page slide like any other.
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="/"]');
      if (!a || !isPageHref(a.getAttribute('href')) || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      transitionNavigate(a.getAttribute('href'));
    };
    return (
      <div className="docs-card docs-card-panel" {...tone} onClick={onClick}>
        {inside}
      </div>
    );
  }

  const isInternal = isPageHref(card.href);
  const onClick = (e) => {
    if (!isInternal) return;
    e.preventDefault();
    transitionNavigate(card.href);
  };
  return (
    <a
      href={card.href}
      onClick={onClick}
      target={isInternal ? undefined : '_blank'}
      rel={isInternal ? undefined : 'noopener noreferrer'}
      className="docs-card"
      {...tone}
    >
      {inside}
    </a>
  );
}
