import React from 'react';
import { BookOpen, CalendarDays, FileText, Home, Image, Mail, Newspaper, Users, Video } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import useTransitionNavigate from '../lib/hooks/useTransitionNavigate';
import { isCovered } from '../lib/hooks/useNavIndex';
import { DOCK } from '../site.nav.js';
import './mobile-dock.css';

// A new name goes in site.nav.js's list as well (test/site-pages.test.mjs).
const ICONS = { book: BookOpen, calendar: CalendarDays, home: Home, image: Image, mail: Mail, news: Newspaper, page: FileText, people: Users, video: Video };

function MobileDockButton({ icon: Icon, label, active = false, onClick }) {
  return (
    <button
      type="button"
      className={`mobile-dock__button${active ? ' mobile-dock__button--active' : ''}`}
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <Icon aria-hidden="true" size={20} strokeWidth={2.2} />
    </button>
  );
}

export default function MobileDock() {
  const location = useLocation();
  const transitionNavigate = useTransitionNavigate();

  const path = location.pathname;
  const goHome = () => {
    if (path === '/') window.dispatchEvent(new Event('mobile-home:go-to-top'));
    else transitionNavigate('/');
  };

  return (
    <nav className="mobile-dock" aria-label="Primary mobile navigation">
      {DOCK.map((item) => {
        const active = isCovered(item, path);
        const home = item.to === '/';
        return (
          <MobileDockButton
            key={item.to}
            icon={ICONS[item.icon] || FileText}
            label={home && active ? 'Back to first slide' : item.label}
            active={active}
            onClick={home ? goHome : () => !active && transitionNavigate(item.to)}
          />
        );
      })}
    </nav>
  );
}
