/**
 * Plain.jsx — the words of a part, without its figure: for when the drawings don't come, and for whoever prints before they have (Figure.jsx). It knows no figure, only what a part in
 * wider/content/more.js can hold, so a new one has it by itself.
 */
import React from 'react';

/** What is read along with marks its words for the picture ({cut: the end}): without one they are just words. */
const bare = (text) => text.replace(/\{[\w-]+: ([^}]+)\}/g, '$1');

export default function Plain({ part, line = (text) => text }) {
  const prose = (text) => bare(text).split('\n\n').map((bit) => <p key={bit}>{line(bit)}</p>);
  const { tells, heads, rows, steps, lines, text, figure, what } = part;
  return (
    <div className="nfg-plain">
      {tells ? tells.map((it) => <section key={it.at}><h3>{it.at}</h3>{prose(it.text)}</section>)
        : rows ? rows.map(([name, ...cells]) => <section key={name}><h3>{line(name)}</h3>{cells.map((cell, n) => (cell ? <p key={heads[n + 1]}><b>{heads[n + 1]}:</b> {line(cell)}</p> : null))}</section>)
          : steps ? <ol>{steps.map((it) => <li key={it.title}><b>{it.title}</b> {it.text ? line(it.text) : null}</li>)}</ol>
            : lines ? <ul>{lines.map((it) => (it.text ? <li key={it.text}><b>{it.who}:</b> {it.text}</li> : <li key={it}>{line(it)}</li>))}</ul>
              : figure ? <p><b>{figure}</b> {line(what)}</p>
                : text ? prose(text) : null}
    </div>
  );
}
