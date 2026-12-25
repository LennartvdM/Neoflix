/**
 * The wider site: /questions, /questions/<slug>, /sheets/<id>. The text is in content/; a place that has a page of its own
 * (with its drawings) is in OWN, all others are set plainly by pages/Plain.jsx.
 */
import React, { Suspense, lazy, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { PLACES } from './content/places';
import { SHEETS } from './content/sheets';
import { Contents, Place, Sheet } from './pages/Plain';
import './wider.css';

const NotFoundPage = lazy(() => import('../pages/not-found/NotFoundPage'));
const OWN = { 'what-changed': lazy(() => import('./pages/WhatChanged')) };

export default function Wider() {
  const { pathname } = useLocation();
  const [, kind, name] = pathname.split('/');
  useEffect(() => {
    window.scrollTo(0, 0); // (in braces: some browsers give a promise back, and React would call that when leaving)
  }, [pathname]);
  if (!name && kind === 'questions') return <Contents />;
  const Own = kind === 'questions' ? OWN[name] : null;
  if (Own) return <Suspense fallback={<div className="wd" />}><Own /></Suspense>;
  if (kind === 'questions' && PLACES[name]) return <Place key={name} slug={name} />;
  if (kind === 'sheets' && SHEETS[name]) return <Sheet key={name} id={name} />;
  return <Suspense fallback={null}><NotFoundPage /></Suspense>;
}
