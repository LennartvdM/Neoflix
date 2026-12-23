import React, { useReducer, useRef, useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useMotionValue, animate } from 'framer-motion';
import useTransitionNavigate from '../lib/hooks/useTransitionNavigate';
import { assetUrl } from '../lib/utils/assetUrl';
import { isCovered, useMenu } from '../lib/hooks/useNavIndex';
import MorePages from './MorePages';
import { say } from './say.js';

const BLOB_HEIGHT_FULL = 32;
const BLOB_HEIGHT_FLAT = 8;
const NAV_CELL_HEIGHT = 28;
const NAV_FONT = 'Montserrat, sans-serif';

/** How wide the bar is with these names in it: what the styles below add up to. */
let pen;
function widthOf(labels, small) {
  pen ||= document.createElement('canvas').getContext('2d');
  pen.font = `500 ${small ? 16 : 18}px ${NAV_FONT}`;
  const text = labels.reduce((sum, label) => sum + pen.measureText(label).width + (small ? 20 : 48), 0);
  return 72 + text + (labels.length - 1) * (small ? 24 : 60) + (small ? 12 : 64);
}

function FaviconLogo({ onClick }) {
  const [spinKey, setSpinKey] = useState(0);

  const handleClick = () => {
    setSpinKey(k => k + 1);
    onClick?.();
  };

  return (
    <motion.div
      className="cursor-pointer"
      onClick={handleClick}
      whileHover={{ scale: 1.15, rotate: 8 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 15 }}
    >
      <motion.img
        key={spinKey}
        src={assetUrl("/favicon.svg")}
        alt={say('Home')}
        width="32"
        height="32"
        initial={spinKey > 0 ? { rotate: 0 } : false}
        animate={spinKey > 0 ? { rotate: 360 } : {}}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      />
      <span className="sr-only">{say('Home')}</span>
    </motion.div>
  );
}

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const transitionNavigate = useTransitionNavigate();

  const handleNavClick = (e, to, section) => {
    e.preventDefault();
    const targetPath = to.split('#')[0] || '/';
    // For links that deep-link into a ScrollSnap section on Home, hand the
    // section id to ScrollSnap's restore key before navigating — ScrollSnap
    // reads this on mount to jump to the right slide.
    if (section) {
      try { sessionStorage.setItem('scrollsnap:return-section', section); } catch {}
    }
    if (targetPath === location.pathname) {
      navigate(to);
    } else {
      // Direction-aware slide. useTransitionNavigate publishes the
      // navbar-index delta into TransitionContext and RouteSlider
      // turns that into a horizontal Framer Motion slide on the
      // content subtree only — the navbar itself keeps rendering live.
      transitionNavigate(to);
    }
  };

  const navRef = useRef(null);
  const blobContainerRef = useRef(null);
  const linkRefs = useRef([]);
  const [blob, setBlob] = useState(null);
  const [blobOpacity, setBlobOpacity] = useState(0.5);
  const [hoverTimer, setHoverTimer] = useState(null);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [traveling, setTraveling] = useState(false);
  const [blobHeight, setBlobHeight] = useState(0);
  // The full size when it fits; else smaller; and if that doesn't fit either,
  // the names an editor put in the bar go under one button together.
  const { bar, more } = useMenu();
  const [room, setRoom] = useState(() => (typeof window !== 'undefined' ? window.innerWidth : Infinity));
  const [, measureAgain] = useReducer((n) => n + 1, 0);
  useEffect(() => { document.fonts?.load(`500 18px ${NAV_FONT}`).then(measureAgain, () => {}); }, []);
  const names = bar.map((l) => l.label);
  const isMobile = room < 768 || widthOf(names, false) > room;
  const folded = more.length > 0 && isMobile && widthOf(names, true) > room;
  const [isCompactMobile, setIsCompactMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 600 : false));
  const settleTimeout = useRef(null);
  const prevIdx = useRef(null);
  const height = useMotionValue(0);
  const prevBlob = useRef({ left: null, width: null });
  const navCellHeight = isMobile ? 26 : NAV_CELL_HEIGHT;

  const NAV_LINKS = folded ? bar.filter((l) => !l.made) : bar;
  const foldAt = folded ? bar.findIndex((l) => l.made) : -1;
  const moreButton = (
    <MorePages
      key="more"
      className="relative z-30"
      pages={more}
      path={location.pathname}
      onGo={transitionNavigate}
      button={({ open, active, toggle }) => (
        <button
          type="button"
          aria-expanded={open}
          onClick={toggle}
          className={`flex items-center justify-center rounded-full border-0 cursor-pointer ${active ? 'bg-[#3a7f7f] text-white' : 'bg-transparent text-[#232324]'}`}
          style={{ fontFamily: NAV_FONT, fontWeight: 500, fontSize: isMobile ? 16 : 18, padding: isMobile ? '0 10px' : '0 24px', height: navCellHeight }}
        >
          {say('More')}
        </button>
      )}
    />
  );

  const isActive = (link) => (link.made ? isCovered(link, location.pathname) : location.pathname === link.to);

  const handleMouseEnter = (idx) => {
    const el = linkRefs.current[idx];
    if (el && blobContainerRef.current) {
      const containerRect = blobContainerRef.current.getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      setBlob({
        left: rect.left - containerRect.left,
        width: rect.width,
        height: rect.height,
      });
      setHoveredIdx(idx);
      setBlobOpacity(1.0);
      if (settleTimeout.current) clearTimeout(settleTimeout.current);
      settleTimeout.current = setTimeout(() => {}, 80);
      if (hoverTimer) clearInterval(hoverTimer);
    }
  };

  const handleMouseLeave = () => {
    setBlob(null);
    setBlobOpacity(0.5);
    setHoveredIdx(null);
    if (hoverTimer) clearInterval(hoverTimer);
    if (settleTimeout.current) clearTimeout(settleTimeout.current);
  };

  useEffect(() => () => { if (hoverTimer) clearInterval(hoverTimer); if (settleTimeout.current) clearTimeout(settleTimeout.current); }, [hoverTimer]);

  useEffect(() => {
    const onResize = () => {
      const width = window.innerWidth;
      setRoom(width);
      setIsCompactMobile(width < 600);
    };
    window.addEventListener('resize', onResize);
    onResize();
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (hoveredIdx !== null && prevIdx.current !== null && hoveredIdx !== prevIdx.current) {
      setTraveling(true);
      setBlobHeight(blob?.height || 0);
      setTimeout(() => {
        setBlobHeight(blob?.height ? blob.height * 0.50 : 0);
        setTimeout(() => {
          setBlobHeight(blob?.height || 0);
          setTraveling(false);
        }, 90);
      }, 1);
    } else if (blob?.height) {
      setBlobHeight(blob.height);
    }
    prevIdx.current = hoveredIdx;
  }, [hoveredIdx, blob?.height]);

  useEffect(() => {
    if (!blob) return;
    if (
      prevBlob.current.left !== null &&
      (prevBlob.current.left !== blob.left || prevBlob.current.width !== blob.width)
    ) {
      animate(height, [blob.height, 0, blob.height], {
        times: [0, 0.5, 1],
        duration: 0.18,
        ease: [0.42, 0, 0.58, 1],
      });
    } else {
      height.set(blob.height);
    }
    prevBlob.current = { left: blob.left, width: blob.width };
  }, [blob?.left, blob?.width, blob?.height]);

  useEffect(() => {
    const updateVar = () => {
      try {
        const navEl = navRef.current;
        const h = isCompactMobile ? 0 : (navEl?.getBoundingClientRect()?.height || 60);
        document.documentElement.style.setProperty('--nav-h', `${Math.round(h)}px`);
      } catch {}
    };
    updateVar();
    window.addEventListener('resize', updateVar);
    return () => window.removeEventListener('resize', updateVar);
  }, [isCompactMobile]);

  useEffect(() => {
    if (isMobile) return;
    const activeIdx = NAV_LINKS.findIndex(link => isActive(link));
    if (activeIdx === -1) {
      setBlob(null);
      return;
    }
    const el = linkRefs.current[activeIdx];
    const container = blobContainerRef.current;
    if (el && container) {
      const containerRect = container.getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      setBlob({
        left: rect.left - containerRect.left,
        width: rect.width,
        height: rect.height,
      });
      setBlobOpacity(0.5);
      setHoveredIdx(null);
    }
  }, [location.pathname, location.hash, isMobile, folded]);

  if (isCompactMobile) return null;

  return (
    <nav ref={navRef} data-app-navbar aria-label={say('Pages of the site')} className="fixed inset-x-0 top-0 z-40 bg-white flex items-center justify-between" style={{ height: 60, borderBottom: '1px solid rgba(28, 54, 100, 0.08)', boxShadow: '0 1px 2px rgba(28, 54, 100, 0.05), 0 2px 8px -2px rgba(28, 54, 100, 0.06)' }}>
      {/* Logo */}
      <div className="flex items-center h-full pl-6 pr-4">
        <FaviconLogo onClick={() => {
          if (location.pathname === '/') {
            // ScrollSnap owns the Home scroll container (window never
            // scrolls with the fixed RouteSlider layout). Dispatch
            // the event ScrollSnap already listens for instead of
            // addressing window.
            window.dispatchEvent(new Event('scrollsnap:go-to-top'));
          } else {
            transitionNavigate('/');
          }
        }} />
      </div>

      {/* Nav links */}
      <div className="flex flex-1 justify-end items-center h-full" style={{ paddingRight: isMobile ? 12 : 64 }}>
        <div
          ref={blobContainerRef}
          className="relative flex items-center"
          onMouseLeave={handleMouseLeave}
          style={{ alignItems: 'center', height: '60px', position: 'relative', gap: isMobile ? '1.5rem' : '3.75rem' }}
        >
          {/* Animated blob */}
          <AnimatePresence>
            {!isMobile && blob && (
              <motion.div
                key="blob"
                initial={{ opacity: 0, x: blob.left, width: blob.width, height: NAV_CELL_HEIGHT }}
                animate={{
                  opacity: blobOpacity,
                  x: blob.left,
                  width: blob.width,
                  height: traveling ? navCellHeight * 0.75 : navCellHeight,
                  transition: {
                    opacity: { duration: 0.18 },
                    x: { type: 'spring', stiffness: 360, damping: 50, mass: 1.2, velocity: 6 },
                    width: { type: 'spring', stiffness: 360, damping: 50, mass: 1.2, velocity: 6 },
                    height: { duration: 0.18, ease: [0.42, 0, 0.58, 1] },
                  },
                }}
                exit={{ opacity: 0, transition: { duration: 0.18 } }}
                className="absolute flex items-center"
                style={{
                  left: 0,
                  borderRadius: '9999px',
                  background: '#d1d5db',
                  boxShadow: '0 0 0 1px var(--edge-3)',
                  zIndex: 1,
                  pointerEvents: 'none',
                  margin: 'auto 0',
                  willChange: 'transform, width, opacity',
                }}
              />
            )}
          </AnimatePresence>

          {/* Nav link items */}
          {NAV_LINKS.map((link, idx) => {
            const active = isActive(link);
            const strong = link.strong;
            const cell = (
              <div
                key={link.to}
                ref={el => linkRefs.current[idx] = el}
                className="relative flex items-center justify-center"
                onMouseEnter={!isMobile ? () => handleMouseEnter(idx) : undefined}
                onFocus={!isMobile ? () => handleMouseEnter(idx) : undefined}
                tabIndex={-1}
                style={{ minHeight: navCellHeight, height: navCellHeight, zIndex: 2 }}
              >
                <AnimatePresence>
                  {active && (
                    <motion.span
                      key="active-pill"
                      className="absolute inset-0 z-20 rounded-full bg-[#3a7f7f]"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      style={{
                        boxShadow: '0 0 0 1px rgba(31, 95, 88, 0.5), 0 2px 8px 0 rgba(82,156,156,0.10)',
                        pointerEvents: 'none',
                        height: navCellHeight,
                        minHeight: navCellHeight,
                        maxHeight: navCellHeight,
                      }}
                    />
                  )}
                </AnimatePresence>
                <a
                  href={link.to}
                  aria-current={active ? 'page' : undefined}
                  onClick={(e) => handleNavClick(e, link.to, link.section)}
                  className={`relative z-30 flex items-center justify-center rounded-full transform-gpu transition duration-200 ease-out
                    hover:scale-105 focus:scale-105
                    ${active ? 'text-white' : strong ? 'text-white' : 'text-[#232324]'}
                    ${strong && !active ? 'bg-[#232324] ring-1 ring-white/20' : ''}
                  `}
                  style={{
                    pointerEvents: 'auto',
                    fontFamily: NAV_FONT,
                    fontWeight: 500,
                    fontSize: isMobile ? 16 : 18,
                    padding: isMobile ? '6px 10px' : '8px 24px',
                    height: navCellHeight,
                    lineHeight: navCellHeight + 'px',
                    userSelect: 'none',
                    WebkitUserSelect: 'none',
                  }}
                >
                  {link.label}
                </a>
              </div>
            );
            return idx === foldAt ? [moreButton, cell] : cell;
          })}
          {foldAt >= NAV_LINKS.length && moreButton}
        </div>
      </div>
    </nav>
  );
}
