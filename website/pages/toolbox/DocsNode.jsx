import React from 'react';
import DocsLink from './DocsLink';
import Hint from './blocks/Hint';
import Tabs from './blocks/Tabs';
import Embed from './blocks/Embed';
import FileLink from './blocks/FileLink';
import Figure from './blocks/Figure';
import Cards from './blocks/Cards';
import WorldMapEmbed from './blocks/WorldMapEmbed';
import Expandable from './blocks/Expandable';
import Stepper from './blocks/Stepper';
import Columns from './blocks/Columns';
import ContentRef from './blocks/ContentRef';
import PageList from './blocks/PageList';
import Button from './blocks/Button';
import { TaskItem } from './blocks/Checklist';
import { say } from '../../shared/say.js';

/** Said before a passage that has the changed colour (changedWords.js). */
export const Changed = () => <span className="docs-sr">{say('Changed')}: </span>;

// Recursive AST renderer. Node shape matches build-docs.mjs output.
export default function DocsNode({ node }) {
  if (!node) return null;
  if (Array.isArray(node)) return <>{node.map((n, i) => <DocsNode key={i} node={n} />)}</>;

  const kids = () => (node.children || []).map((c, i) => <DocsNode key={i} node={c} />);

  switch (node.type) {
    case 'root':
      return <>{kids()}</>;

    case 'paragraph':
      return node.changed ? <p className="docs-changed"><Changed />{kids()}</p> : <p>{kids()}</p>;

    case 'heading': {
      const Tag = `h${Math.min(Math.max(node.depth || 2, 1), 6)}`;
      return <Tag id={node.id} className={node.changed ? 'docs-changed' : undefined}>{node.changed && <Changed />}{kids()}</Tag>;
    }

    case 'text':
      return node.value;

    case 'strong':
      return <strong>{kids()}</strong>;
    case 'emphasis':
      return <em>{kids()}</em>;
    case 'delete':
      return <del>{kids()}</del>;
    case 'inlineCode':
      return <code>{node.value}</code>;
    case 'break':
      return <br />;
    case 'thematicBreak':
      return <hr />;

    case 'link':
      return (
        <DocsLink href={node.href} internal={node.internal} external={node.external}>
          {kids()}
        </DocsLink>
      );

    case 'image':
      return <img src={node.src} alt={node.alt || ''} title={node.title || undefined} loading="lazy" />;

    case 'list': {
      // A task list: its items are checkboxes the reader can tick.
      // Any other list is a `docs-list`: the class is what gives it its
      // bullets or numbers back (docs.css) — a bare `ul` rule would also
      // reach the lists inside the Framer world map (CLAUDE.md rule 10).
      const kind = (node.children || []).some((c) => c.checked != null) ? 'docs-tasks' : 'docs-list';
      return node.ordered ? (
        <ol start={node.start || undefined} className={kind}>{kids()}</ol>
      ) : (
        <ul className={kind}>{kids()}</ul>
      );
    }
    case 'listItem':
      if (node.checked != null) return <TaskItem node={node}>{kids()}</TaskItem>;
      return <li>{kids()}</li>;

    case 'blockquote':
      return <blockquote>{kids()}</blockquote>;

    case 'code': {
      const pre = (
        <pre><code className={node.lang ? `language-${node.lang}` : undefined}>{node.value}</code></pre>
      );
      if (!node.title) return pre;
      return (
        <div className="docs-code">
          <div className="docs-code-title">{node.title}</div>
          {pre}
        </div>
      );
    }

    case 'table': {
      // Markdown's first row is the header — except in the one-column
      // tables GitBook writes for a boxed list, where it is just the first
      // row. The wrapper is what scrolls when a table is wider than a phone.
      const all = node.children || [];
      const headed = all.some((r) => (r.children || []).length > 1);
      const [head, rows] = headed ? [all[0], all.slice(1)] : [null, all];
      return (
        <div className="docs-table-wrap">
          <table className="docs-table">
            {head && (
              <thead>
                <tr>{(head.children || []).map((c, i) => <th key={i} scope="col" className={c.changed ? 'docs-changed' : undefined}>{c.changed && <Changed />}<DocsNode node={c.children || []} /></th>)}</tr>
              </thead>
            )}
            <tbody>{rows.map((r, i) => <DocsNode key={i} node={r} />)}</tbody>
          </table>
        </div>
      );
    }
    case 'tableRow':
      return <tr>{kids()}</tr>;
    case 'tableCell':
      return <td className={node.changed ? 'docs-changed' : undefined}>{node.changed && <Changed />}{kids()}</td>;

    case 'hint':
      return <Hint style={node.style}>{kids()}</Hint>;
    case 'tabs':
      return <Tabs>{node.children || []}</Tabs>;
    case 'tab':
      // Rendered by Tabs; ignore if it leaks through
      return <div>{kids()}</div>;
    case 'embed':
      return <Embed url={node.url}>{kids()}</Embed>;
    case 'file':
      return <FileLink src={node.src} name={node.name} caption={node.caption} />;
    case 'figure':
      return <Figure src={node.src} alt={node.alt} caption={node.caption} />;
    case 'cards':
      return <Cards cards={node.cards} size={node.size} />;
    case 'worldmap':
      return <WorldMapEmbed city={node.city} still={node.still} />;
    case 'details':
      return <Expandable summary={node.summary} open={node.open}>{kids()}</Expandable>;
    case 'stepper':
      return <Stepper steps={node.children} />;
    case 'columns':
      return <Columns columns={node.children} />;
    case 'step':
    case 'column':
      // Rendered by their parent; ignore if one leaks through
      return <div>{kids()}</div>;
    case 'contentRef':
      return <ContentRef href={node.href} slug={node.slug} url={node.url} />;
    case 'pageList':
      return <PageList of={node.of} />;
    case 'button':
      return <Button href={node.href} internal={node.internal} kind={node.kind} label={node.label} />;

    case 'html':
      // A list tag on its own (GitBook wraps a table cell's text in
      // <ul><li>…</li></ul>, and markdown hands over each tag separately)
      // would render as an empty list beside its own words.
      if (/^\s*<\/?(ul|ol|li)\s*>\s*$/i.test(node.value || '')) return null;
      // Inline color markers etc. Safe to passthrough — content is trusted
      // (comes from our own docs repo via build-time transform).
      return <span dangerouslySetInnerHTML={{ __html: node.value }} />;

    default:
      return null;
  }
}
