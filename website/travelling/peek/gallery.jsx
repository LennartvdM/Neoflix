/** All peeks beside each other, to look at (README.md). Not in the build. ?all: every section there is; ?all=figure&level=1: those of one look, as tags. */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import '../../index.css';
import '../look.css';
import '../travelling.css';
import '../page.css';
import '../column.css';
import '../layout.css';
import '../../wider/figures/figures.css';
import './peek.css';
import { MORE } from '../../wider/content/more.js';
import { ORDER } from '../site.js';
import { SHEETS } from '../../wider/content/sheets.js';
import Card from './Card.jsx';
import { looksLike, targetOf } from './levels.js';

const Row = ({ name, children }) => <section style={{ margin: '0 0 34px' }}><h3 style={{ font: '600 15px var(--text)', margin: '0 0 12px', color: 'var(--brand)' }}>{name}</h3><div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'flex-start' }}>{children}</div></section>;
const One = ({ to, level, says }) => <div><div className="pk" style={{ position: 'static', opacity: 1, animation: 'none' }}><Card target={targetOf(to)} level={level} /></div>{says ? <small style={{ font: '12px var(--text)', color: '#5c6084' }}>{says}</small> : null}</div>;
const asked = new URLSearchParams(window.location.search);
const [all, level] = [asked.get('all'), Number(asked.get('level') || 2)];
const sections = ORDER.flatMap((page) => (MORE[page] || []).filter((part) => part.name).map((part) => ({ to: `/questions/${page}#${part.name}`, look: looksLike(page, part) })));
const SOME = ['/questions/kept-for#Who does it belong to?', '/questions/what-is-recorded#The equipment', '/questions/does-it-work#What the studies found', '/questions/how-to-begin#Step by step', '/sheets/chair', '/publications/practical-guidance', '/questions/the-room'];

createRoot(document.getElementById('root')).render(
  <MemoryRouter>
    <div className="trv" style={{ position: 'static', height: 'auto', overflow: 'visible', display: 'block', padding: 0 }}><div className="trv-pg" style={{ position: 'static', overflow: 'visible', padding: 28, background: 'none', animation: 'none' }}>
      {all != null ? sections.filter(({ look }) => !all || look === all).map((x) => <div key={x.to} style={{ display: 'inline-block', margin: 9, verticalAlign: 'top' }}><One to={x.to} level={level} says={x.look} /></div>) : (
        <>
          <Row name="1  In a text, or a source">{SOME.map((to) => <One key={to} to={to} level={1} />)}</Row>
          <Row name="2  Beside a list">{[...SOME.slice(0, 5), '/questions/like-ours#Side by side', '/questions/the-staffs-say#80 of 125'].map((to) => <One key={to} to={to} level={2} />)}</Row>
          <Row name="2  Sheets, hospitals and subjects">{[...Object.keys(SHEETS).slice(0, 3).map((id) => `/sheets/${id}`), '/threads/vienna', '/threads/feeling-safe'].map((to) => <One key={to} to={to} level={2} />)}</Row>
          <Row name="3  A page, from the contents">{['the-room', 'kept-for', 'what-is-recorded', 'about-neoflix'].map((x) => <One key={x} to={`/questions/${x}`} level={3} />)}</Row>
        </>
      )}
    </div></div>
  </MemoryRouter>,
);
