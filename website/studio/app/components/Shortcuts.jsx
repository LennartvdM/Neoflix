/**
 * Shortcuts.jsx — the keyboard-shortcut sheet (⌘/), GitBook-style.
 *
 * Every row here is a binding that exists in this build — checked against
 * the code, not copied from TipTap's docs:
 *   App.jsx            ⌘K / ⌘P palette, ⌘⇧P preview, ⌘\ sidebar, ⌘/ this sheet
 *   TopBar.jsx         ⌘S save
 *   Sidebar.jsx        F2 rename, arrow keys in the page tree
 *   editor/extensions  ⌘K link, ⌘⌥0 text, ⌘⇧X strikethrough, "/" menu, undo/redo
 *   editor/schema.js   the TipTap nodes and marks that are loaded, with their
 *                      default keys and markdown input rules (no Underline,
 *                      no markdown-link rule: `markdownLinks` is off)
 * If an extension is added or removed, update this list with it.
 */
import React from 'react';
import { Keyboard, Command, Type, Bold, LayoutList, Lightbulb } from 'lucide-react';
import { ui } from '../state/ui.js';
import { Dialog, Kbd, modKey, isMac } from './ui.jsx';
import '../styles/commands.css';

const MOD = modKey;
const ALT = isMac ? '⌥' : 'Alt';
const SHIFT = isMac ? '⇧' : 'Shift';
const ENTER = isMac ? '↵' : 'Enter';

/**
 * Row: [label, combos, { md, note }]
 *   combos  array of key arrays, shown with "or" between them
 *   md      a markdown shortcut typed in the text (shown as code)
 *   note    small print under the label
 */
const SECTIONS = [
  {
    title: 'General',
    icon: Command,
    rows: [
      ['Search pages and actions', [[MOD, 'K']]],
      ['Save your changes', [[MOD, 'S']]],
      ['Show or hide the preview', [[MOD, SHIFT, 'P']]],
      ['Show or hide the sidebar', [[MOD, '\\']]],
      ['Show these shortcuts', [[MOD, '/']]],
      ['Close a menu or dialog', [['Esc']]],
    ],
    more: {
      title: 'In search',
      rows: [
        ['Move through results', [['↑'], ['↓']]],
        ['Open the result', [[ENTER]]],
        ['Show only actions', [], { md: '>', note: 'Type it first' }],
      ],
    },
    after: {
      title: 'In the page tree',
      rows: [
        ['Move between pages', [['↑'], ['↓']]],
        ['Fold or unfold', [['←'], ['→']]],
        ['Rename the page', [['F2']]],
      ],
    },
  },
  {
    title: 'Editing',
    icon: Type,
    rows: [
      ['Insert a block', [], { md: '/', note: 'At the start of a line or after a space' }],
      ['Undo', [[MOD, 'Z']]],
      ['Redo', [[MOD, SHIFT, 'Z'], [MOD, 'Y']]],
      ['New line, same paragraph', [[SHIFT, ENTER]]],
      ['Indent a list item', [['Tab']]],
      ['Outdent a list item', [[SHIFT, 'Tab']]],
      ['Next table cell', [['Tab']]],
      ['Previous table cell', [[SHIFT, 'Tab']]],
      ['Leave a code block', [[ENTER, ENTER, ENTER]], { note: 'At the end of the block' }],
    ],
  },
  {
    title: 'Formatting',
    icon: Bold,
    rows: [
      ['Bold', [[MOD, 'B']], { md: '**text**' }],
      ['Italic', [[MOD, 'I']], { md: '*text*' }],
      ['Strikethrough', [[MOD, SHIFT, 'X']], { md: '~~text~~' }],
      ['Inline code', [[MOD, 'E']], { md: '`text`' }],
      ['Link', [[MOD, 'K']], { note: 'With text selected — or paste a web address over it' }],
    ],
  },
  {
    title: 'Blocks',
    icon: LayoutList,
    rows: [
      ['Text', [[MOD, ALT, '0']]],
      ['Heading 1', [[MOD, ALT, '1']], { md: '# ' }],
      ['Heading 2', [[MOD, ALT, '2']], { md: '## ' }],
      ['Heading 3', [[MOD, ALT, '3']], { md: '### ' }],
      ['Bulleted list', [[MOD, SHIFT, '8']], { md: '- ' }],
      ['Numbered list', [[MOD, SHIFT, '7']], { md: '1. ' }],
      ['Task list', [[MOD, SHIFT, '9']], { md: '[ ] ' }],
      ['Quote', [[MOD, SHIFT, 'B']], { md: '> ' }],
      ['Code block', [[MOD, ALT, 'C']], { md: '``` ' }],
      ['Divider', [], { md: '---' }],
    ],
  },
];

function Combo({ keys }) {
  return (
    <span className="st-keys-combo">
      {keys.map((k, i) => (
        <Kbd key={i}>{k}</Kbd>
      ))}
    </span>
  );
}

function Row({ label, combos, extra = {} }) {
  const parts = combos.map((c, i) => <Combo key={i} keys={c} />);
  if (extra.md) parts.push(<code key="md" className="st-keys-md">{extra.md}</code>);
  return (
    <div className="st-keys-row">
      <dt>
        {label}
        {extra.note && <small>{extra.note}</small>}
      </dt>
      <dd>
        {parts.map((p, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span className="st-keys-or">or</span>}
            {p}
          </React.Fragment>
        ))}
      </dd>
    </div>
  );
}

function Rows({ rows }) {
  return (
    <dl className="st-keys-list">
      {rows.map(([label, combos, extra]) => (
        <Row key={label} label={label} combos={combos} extra={extra} />
      ))}
    </dl>
  );
}

export default function Shortcuts() {
  const close = () => ui.set({ shortcuts: false });
  return (
    <Dialog open onClose={close} title="Keyboard shortcuts" icon={Keyboard} size="xl">
      <p className="st-keys-intro">
        The grey ones are markdown you can simply type: block shortcuts at the start of a line, followed by a space.
      </p>
      <div className="st-keys-grid">
        {SECTIONS.map((s) => {
          const Icon = s.icon;
          return (
            <section key={s.title} className="st-keys-section" aria-labelledby={`st-keys-${s.title}`}>
              <h3 id={`st-keys-${s.title}`}>
                <Icon size={13} aria-hidden="true" /> {s.title}
              </h3>
              <Rows rows={s.rows} />
              {s.more && (
                <>
                  <h4 className="st-keys-sub">{s.more.title}</h4>
                  <Rows rows={s.more.rows} />
                </>
              )}
              {s.after && (
                <>
                  <h4 className="st-keys-sub">{s.after.title}</h4>
                  <Rows rows={s.after.rows} />
                </>
              )}
            </section>
          );
        })}
      </div>
      <p className="st-keys-note">
        <Lightbulb size={14} aria-hidden="true" />
        <span>
          Type <code className="st-keys-md">/</code> in a page for every block — hints, tabs, expandables, cards, images and more.
        </span>
      </p>
    </Dialog>
  );
}
