/**
 * ui.jsx — the Studio's small component kit. Styling lives in studio.css
 * (`st-` classes); these add behaviour: positioning, focus, keyboard.
 */
import React, { createContext, forwardRef, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Check, AlertTriangle, Info, CheckCircle2 } from 'lucide-react';
import { useStore } from '../state/store.js';
import { useWs } from '../state/workspace.js';
import { toasts, dismissToast, pauseToasts, resumeToasts } from './toast.js';
import { Tooltip, useFloating, usePresence, usePresenceState, useLayer, useSafeArea, useFlick, lastModality, lastPointerType, layersAbove as above } from './overlay.jsx';

export { toast } from './toast.js';
export { Tooltip, useFloating, HoverCard, Presence, OverlayRoot } from './overlay.jsx';

// ---------------------------------------------------------------------------
// Buttons
// ---------------------------------------------------------------------------

export const Button = forwardRef(function Button({ variant, size, block, icon: Icon, children, loading, className, ...rest }, ref) {
  return (
    <button ref={ref} type="button" className={className ? `st-btn ${className}` : 'st-btn'} data-variant={variant} data-size={size} data-block={block || undefined} {...rest} disabled={rest.disabled || loading}>
      {loading ? <span className="st-spinner" /> : Icon ? <Icon size={size === 'sm' ? 14 : 16} /> : null}
      {children}
    </button>
  );
});

export const IconButton = forwardRef(function IconButton({ icon: Icon, label, active, size, shortcut, iconSize, className, ...rest }, ref) {
  const btn = (
    <button ref={ref} type="button" className={className ? `st-icon-btn ${className}` : 'st-icon-btn'} aria-label={label} data-active={active || undefined} data-size={size} {...rest}>
      <Icon size={iconSize || (size === 'sm' ? 14 : 16)} />
    </button>
  );
  return label ? <Tooltip label={label} shortcut={shortcut}>{btn}</Tooltip> : btn;
});

export function Kbd({ children }) {
  return <kbd className="st-kbd">{children}</kbd>;
}

export const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
export const modKey = isMac ? '⌘' : 'Ctrl';

export function Badge({ tone, children, ...rest }) {
  return (
    <span className="st-badge" data-tone={tone} {...rest}>
      {children}
    </span>
  );
}

export function Spinner() {
  return <span className="st-spinner" role="status" aria-label="Loading" />;
}

// GitHub avatars come through the site's own origin (netlify.toml proxies
// /studio-api/avatars/*): the CSP only allows images from 'self', and any
// other host would be blocked anyway, so those fall back to initials.
function avatarSrc(url) {
  // A Google picture arrives as data (server/gate.js fetched it once).
  if (typeof url === 'string' && /^data:image\/(jpeg|png|webp|gif);base64,/.test(url)) return url;
  try {
    const u = new URL(url, window.location.origin);
    if (u.origin === window.location.origin) return u.href;
    if (u.hostname === 'avatars.githubusercontent.com') return `/studio-api/avatars${u.pathname}${u.search}`;
  } catch {
    /* not a URL */
  }
  return null;
}

// Initials get one of a few soft tints, by name: in a list of people, the
// same person is the same colour everywhere.
const TINTS = 6;
const tintOf = (s) => {
  let h = 0;
  for (const c of String(s)) h = (h * 31 + c.codePointAt(0)) >>> 0;
  return h % TINTS;
};

export function Avatar({ user, size = 24 }) {
  const [failed, setFailed] = useState(false);
  // Work signed through the gate carries a name only (github.js authorOf):
  // where that name is the person signed in, it wears her own picture.
  const me = useWs((s) => s.user);
  const mine = !user?.avatarUrl && !user?.login && !!user?.name && me?.via === 'google' && user.name === me.name;
  const who = user?.name || user?.login || '?';
  const initials = who
    .split(/\s+/)
    .filter((w) => /^[\p{L}\p{N}]/u.test(w))
    .map((w) => [...w][0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const url = mine ? me.avatarUrl : user?.avatarUrl;
  const src = !failed && url ? avatarSrc(url) : null;
  return (
    <span className="st-avatar" data-tint={src ? undefined : tintOf(who)} style={{ width: size, height: size, fontSize: size * 0.42 }} title={user?.name || user?.login}>
      {src ? <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} /> : initials || '?'}
    </span>
  );
}

export function Empty({ icon: Icon, title, children, action }) {
  return (
    <div className="st-empty">
      {Icon && <Icon size={32} />}
      {title && <h3>{title}</h3>}
      {children && <div>{children}</div>}
      {action && <div style={{ marginTop: 14 }}>{action}</div>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Form controls
// ---------------------------------------------------------------------------

export function Field({ label, hint, children, count, max, htmlFor }) {
  return (
    <div className="st-field">
      {label && <label htmlFor={htmlFor}>{label}</label>}
      {children}
      {(hint || max) && (
        <div className="st-row">
          {hint && <span className="st-hint-text st-spacer">{hint}</span>}
          {max && (
            <span className="st-counter" data-over={count > max || undefined} style={{ marginLeft: 'auto' }}>
              {count}/{max}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function Toggle({ checked, onChange, label, ...rest }) {
  return (
    <label className="st-toggle">
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} {...rest} />
      <span className="st-toggle-track" />
      {label && <span>{label}</span>}
    </label>
  );
}

export function Segmented({ value, onChange, options, label }) {
  // one thumb that slides to the chosen option
  const ref = useRef(null);
  const thumb = useRef(null);
  const placed = useRef(false);
  const place = useCallback(() => {
    const on = ref.current?.querySelector('button[aria-pressed="true"]');
    const t = thumb.current;
    if (!t) return;
    if (!on || !on.offsetWidth) {
      t.style.opacity = '0';
      placed.current = false;
      return;
    }
    if (!placed.current) t.style.transition = 'none';
    Object.assign(t.style, { opacity: '1', width: `${on.offsetWidth}px`, transform: `translateX(${on.offsetLeft}px)` });
    if (!placed.current) {
      void t.offsetWidth;
      t.style.transition = '';
      placed.current = true;
    }
  }, []);
  useLayoutEffect(place);
  // fonts arriving, or a hidden panel opening, change the widths
  useEffect(() => {
    if (typeof ResizeObserver === 'undefined' || !ref.current) return undefined;
    const ro = new ResizeObserver(() => place());
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [place]);
  return (
    <div ref={ref} className="st-segmented" role="group" aria-label={label}>
      <span ref={thumb} className="st-seg-thumb" aria-hidden="true" />
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)} title={o.title}>
          {o.icon && <o.icon size={14} />}
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A textarea that grows with its content (titles, descriptions). onChange gets the text, not the event. */
export const AutoTextarea = forwardRef(function AutoTextarea({ value, onChange, className, onEnter, onKeyDown, ...rest }, outer) {
  const ref = useRef(null);
  const set = useCallback(
    (el) => {
      ref.current = el;
      if (typeof outer === 'function') outer(el);
      else if (outer) outer.current = el;
    },
    [outer],
  );
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = '0px';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  return (
    <textarea
      ref={set}
      rows={1}
      className={className}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\n/g, onEnter ? '' : '\n'))}
      onKeyDown={(e) => {
        if (onEnter && e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
          e.preventDefault();
          onEnter(e);
        }
        onKeyDown?.(e);
      }}
      {...rest}
    />
  );
});

// ---------------------------------------------------------------------------
// Floating: Popover, Menu (tooltips, hover cards: overlay.jsx)
// ---------------------------------------------------------------------------

/**
 * <Popover anchor={el} open onClose>…</Popover>
 * Closes on Escape and outside press; focus moves in and back. Opened with
 * the mouse, it also closes once the pointer wanders `margin` px away from
 * it and its anchor (the safe area, overlay.jsx) — unless something was
 * typed into it, or `dismissOnLeave` is false.
 */
export function Popover({ anchor, open, onClose, placement, children, className = 'st-popover', role = 'dialog', label, autoFocus = true, matchWidth, style, dismissOnLeave = true, margin = 40 }) {
  const [el, setEl] = useState(null);
  const [byPointer, setByPointer] = useState(false);
  const { mounted, state } = usePresence(open, 130);
  const close = useRef(onClose);
  close.current = onClose;
  useLayoutEffect(() => {
    if (open) setByPointer(lastModality() === 'pointer' && lastPointerType() !== 'touch');
  }, [open]);
  useFloating(anchor, el, { placement, open: mounted, matchWidth });
  useLayer(el, open);
  useSafeArea({ active: open && dismissOnLeave && byPointer, trigger: anchor, floating: el, margin, grace: 220, onLeave: () => close.current?.() });
  useEffect(() => {
    if (!open || !el) return undefined;
    const prev = document.activeElement;
    if (autoFocus) {
      const first = el.querySelector('[data-autofocus], input, textarea, select, button, [tabindex]');
      (first || el).focus({ preventScroll: true });
    }
    const onDown = (e) => {
      if (el.contains(e.target)) return;
      if (anchor instanceof Element && anchor.contains(e.target)) return;
      if (above(el).some((l) => l.contains(e.target))) return;
      close.current?.();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close.current?.();
      }
    };
    document.addEventListener('pointerdown', onDown, true);
    el.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      el.removeEventListener('keydown', onKey);
      if (autoFocus && prev && document.contains(prev) && el.contains(document.activeElement)) prev.focus?.({ preventScroll: true });
    };
  }, [open, el, anchor, autoFocus]);
  if (!mounted) return null;
  return createPortal(
    <div ref={setEl} className={className} role={role} aria-label={label} tabIndex={-1} data-state={state} style={{ left: -9999, top: -9999, ...style }}>
      {children}
    </div>,
    document.body,
  );
}

/**
 * <Menu trigger={(props) => <IconButton {...props} …/>} items={[…]} />
 * items: { label, icon, onSelect, tone, shortcut, desc, checked, disabled } | 'sep' | { heading }
 *
 * One highlight glides between the items (mouse or arrow keys); opened
 * from the keyboard, the first item is highlighted straight away.
 */
export function Menu({ trigger, items, placement = 'bottom-start', onOpenChange, label = 'Menu' }) {
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState(null);
  const [active, setActive] = useState(-1);
  const kept = useRef([]);
  const list = open ? (typeof items === 'function' ? items() : items).filter(Boolean) : kept.current;
  if (open) kept.current = list;
  const selectable = list.map((it, i) => (typeof it === 'object' && it.onSelect && !it.disabled ? i : -1)).filter((i) => i >= 0);
  const close = useCallback(() => {
    setOpen(false);
    onOpenChange?.(false);
  }, [onOpenChange]);
  const toggle = (e) => {
    e?.stopPropagation?.();
    e?.preventDefault?.(); // a menu inside a link (the page tree) opens the menu, not the page
    setOpen((o) => {
      onOpenChange?.(!o);
      return !o;
    });
    setActive(-1);
  };
  useEffect(() => {
    if (open && lastModality() === 'keyboard') setActive(selectable[0] ?? -1);
    // only when it opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const onKeyDown = (e) => {
    if (!selectable.length) return;
    const pos = selectable.indexOf(active);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive(selectable[(pos + 1) % selectable.length]);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(selectable[(pos - 1 + selectable.length) % selectable.length]);
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      setActive(selectable[e.key === 'Home' ? 0 : selectable.length - 1]);
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      close();
      list[active].onSelect();
    }
  };
  return (
    <>
      {trigger({ ref: setAnchor, onClick: toggle, 'aria-haspopup': 'menu', 'aria-expanded': open })}
      <Popover anchor={anchor} open={open} onClose={close} placement={placement} role="menu" label={label}>
        <div className="st-menu" onKeyDown={onKeyDown} onMouseLeave={() => setActive(-1)} tabIndex={-1} data-autofocus style={{ outline: 'none' }}>
          <Glide active={active} />
          {list.map((it, i) => {
            if (it === 'sep') return <div key={i} className="st-menu-sep" />;
            if (it.heading) return <div key={i} className="st-menu-heading">{it.heading}</div>;
            if (it.render) return <React.Fragment key={i}>{it.render({ close })}</React.Fragment>;
            const Icon = it.icon;
            return (
              <button
                key={i}
                type="button"
                role={it.checked != null ? 'menuitemcheckbox' : 'menuitem'}
                aria-checked={it.checked != null ? !!it.checked : undefined}
                className="st-menu-item"
                data-index={i}
                data-tone={it.tone}
                data-active={active === i || undefined}
                disabled={it.disabled}
                onMouseEnter={() => setActive(it.disabled ? -1 : i)}
                onClick={(e) => {
                  e.stopPropagation();
                  close();
                  it.onSelect?.();
                }}
              >
                <span className="st-menu-icon">{Icon ? <Icon size={16} /> : it.checked ? <Check size={16} /> : null}</span>
                <span className="st-menu-label">
                  {it.label}
                  {it.desc && <span className="st-menu-desc">{it.desc}</span>}
                </span>
                {it.shortcut && <Kbd>{it.shortcut}</Kbd>}
              </button>
            );
          })}
        </div>
      </Popover>
    </>
  );
}

/**
 * The highlight behind a list's active row (`[data-index=active]` inside
 * the same parent): it slides from row to row instead of blinking, and
 * fades when the pointer leaves the list.
 */
export function Glide({ active }) {
  const ref = useRef(null);
  const shown = useRef(false);
  useLayoutEffect(() => {
    const g = ref.current;
    const row = active >= 0 ? g?.parentElement?.querySelector(`:scope > [data-index="${active}"]`) : null;
    if (!g) return;
    if (!row) {
      g.dataset.on = 'false';
      shown.current = false;
      return;
    }
    // first appearance: jump into place, then fade in; after that, slide
    g.style.transition = shown.current ? '' : 'none';
    g.style.transform = `translateY(${row.offsetTop}px)`;
    g.style.height = `${row.offsetHeight}px`;
    if (!shown.current) {
      void g.offsetHeight;
      g.style.transition = '';
    }
    g.dataset.on = 'true';
    shown.current = true;
  }, [active]);
  return <span ref={ref} className="st-glide" data-on="false" aria-hidden="true" />;
}

// ---------------------------------------------------------------------------
// Dialogs
// ---------------------------------------------------------------------------

const narrowQuery = '(max-width: 600px)';

/**
 * <Dialog open onClose title>…</Dialog> — centred over a blurred, tinted
 * backdrop; on a phone it is a sheet from the bottom that can be flicked
 * down. Stacked dialogs blur the one underneath too. Leaves with an exit
 * animation, also when rendered inside <Presence> and removed.
 */
export function Dialog({ open: openProp, onClose, title, children, footer, size, icon: Icon, labelledBy }) {
  const presence = usePresenceState();
  const open = !!openProp && presence !== 'closed';
  const { mounted, state } = usePresence(open, 190);
  const [panel, setPanel] = useState(null);
  const [top, setTop] = useState(null);
  const id = useId();
  const close = useRef(onClose);
  close.current = onClose;
  const downOnBackdrop = useRef(false);
  const narrow = typeof window !== 'undefined' && window.matchMedia?.(narrowQuery).matches;
  useLayer(panel, open);
  useFlick(panel, () => close.current?.(), { handle: top, enabled: open && narrow });
  useEffect(() => {
    if (!open || !panel) return undefined;
    const prev = document.activeElement;
    const el = panel;
    const first = el.querySelector('[data-autofocus]') || el.querySelector('input, textarea, select, button:not([data-close])');
    (first || el).focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close.current?.();
      }
      if (e.key === 'Tab') {
        const f = [...el.querySelectorAll('a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])')].filter((n) => n.offsetParent !== null);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    el.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('keydown', onKey);
      if (prev && document.contains(prev)) prev.focus?.({ preventScroll: true });
    };
  }, [open, panel]);
  if (!mounted) return null;
  return createPortal(
    <div
      className="st-overlay"
      data-state={state}
      // Close on a click that starts AND ends on the backdrop: selecting
      // text in the dialog and letting go outside it is not a dismissal.
      onPointerDown={(e) => (downOnBackdrop.current = e.target === e.currentTarget && !above(panel).length)}
      onClick={(e) => {
        if (downOnBackdrop.current && e.target === e.currentTarget) close.current?.();
        downOnBackdrop.current = false;
      }}
    >
      <div ref={setPanel} className="st-dialog" data-size={size} data-state={state} role="dialog" aria-modal="true" aria-labelledby={labelledBy || id} tabIndex={-1}>
        <div ref={setTop} className="st-dialog-top">
          <span className="st-grip-bar" aria-hidden="true">
            <span />
          </span>
          {title != null && (
            <div className="st-dialog-head">
              {Icon && <Icon size={18} />}
              <h2 className="st-dialog-title" id={id}>
                {title}
              </h2>
              <IconButton icon={X} label="Close" onClick={() => close.current?.()} data-close />
            </div>
          )}
        </div>
        <div className="st-dialog-body">{children}</div>
        {footer && <div className="st-dialog-foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

// Imperative confirm/prompt, styled like the rest of the Studio.
const DialogHost = createContext(null);

export function DialogProvider({ children }) {
  const [req, setReq] = useState(null);
  const [value, setValue] = useState('');
  const ask = useCallback(
    (opts) =>
      new Promise((resolve) => {
        setValue(opts.defaultValue ?? '');
        setReq({ ...opts, resolve });
      }),
    [],
  );
  const done = (v) => {
    req?.resolve(v);
    setReq(null);
  };
  // keep the last question on screen while its dialog animates out
  const last = useRef(null);
  if (req) last.current = req;
  const shown = req || last.current;
  return (
    <DialogHost.Provider value={ask}>
      {children}
      <Dialog
        open={!!req}
        onClose={() => done(shown?.prompt ? null : false)}
        title={shown?.title}
        icon={shown?.tone === 'danger' ? AlertTriangle : undefined}
        footer={
          <>
            <Button variant="ghost" onClick={() => done(shown?.prompt ? null : false)}>
              {shown?.cancelLabel || 'Cancel'}
            </Button>
            <Button
              variant={shown?.tone === 'danger' ? 'danger' : 'primary'}
              onClick={() => done(shown?.prompt ? value : true)}
              disabled={shown?.prompt && shown?.required !== false && !String(value).trim()}
            >
              {shown?.confirmLabel || 'OK'}
            </Button>
          </>
        }
      >
        {shown?.message && <div style={{ color: 'var(--st-text-2)', marginBottom: shown?.prompt ? 12 : 0 }}>{shown.message}</div>}
        {shown?.prompt && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (shown.required === false || String(value).trim()) done(value);
            }}
          >
            <input className="st-input" data-autofocus value={value} placeholder={shown.placeholder} aria-label={shown.title} aria-describedby={shown.hint ? 'st-ask-hint' : undefined} onChange={(e) => setValue(e.target.value)} />
            {shown.hint && (
              <p id="st-ask-hint" className="st-ask-hint">
                {shown.hint(String(value))}
              </p>
            )}
          </form>
        )}
      </Dialog>
    </DialogHost.Provider>
  );
}

export function useAsk() {
  const ask = useContext(DialogHost);
  return {
    confirm: (opts) => ask({ confirmLabel: 'Confirm', ...opts }),
    prompt: (opts) => ask({ confirmLabel: 'OK', ...opts, prompt: true }),
  };
}

// ---------------------------------------------------------------------------
// Toasts
// ---------------------------------------------------------------------------

export function Toasts() {
  const list = useStore(toasts, (s) => s.list);
  return createPortal(
    <div className="st-toasts" role="status" aria-live="polite" onPointerEnter={pauseToasts} onPointerLeave={resumeToasts}>
      {list.map((t) => (
        <div key={t.id} className="st-toast" data-tone={t.tone} data-state={t.leaving ? 'closed' : 'open'}>
          <span className="st-toast-icon">{t.tone === 'error' ? <AlertTriangle size={16} /> : t.tone === 'success' ? <CheckCircle2 size={16} /> : <Info size={16} />}</span>
          <span style={{ flex: 1 }}>{t.message}</span>
          {t.action && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                t.action.onClick();
                dismissToast(t.id);
              }}
              style={{ color: 'inherit' }}
            >
              {t.action.label}
            </Button>
          )}
          <button type="button" className="st-icon-btn" data-size="sm" aria-label="Dismiss" onClick={() => dismissToast(t.id)} style={{ color: 'inherit' }}>
            <X size={14} />
          </button>
        </div>
      ))}
    </div>,
    document.body,
  );
}

// ---------------------------------------------------------------------------
// Misc hooks
// ---------------------------------------------------------------------------

/** Global keyboard shortcut. `combo` like 'mod+k', 'mod+shift+p', '?'. */
export function useHotkey(combo, handler, { enabled = true, allowInInputs = true } = {}) {
  const h = useRef(handler);
  h.current = handler;
  useEffect(() => {
    if (!enabled) return;
    const parts = combo.toLowerCase().split('+');
    const key = parts.pop();
    const want = { mod: parts.includes('mod'), shift: parts.includes('shift'), alt: parts.includes('alt') };
    const on = (e) => {
      if (e.defaultPrevented) return; // already handled closer to the target (the editor's own keys)
      const mod = isMac ? e.metaKey : e.ctrlKey;
      if (mod !== want.mod || e.shiftKey !== want.shift || e.altKey !== want.alt) return;
      if (e.key.toLowerCase() !== key && e.code?.toLowerCase() !== `key${key}`) return;
      if (!allowInInputs && /^(input|textarea|select)$/i.test(e.target.tagName)) return;
      if (!allowInInputs && e.target.isContentEditable) return;
      e.preventDefault();
      h.current(e);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [combo, enabled, allowInInputs]);
}

export function timeAgo(date) {
  if (!date) return '';
  const d = typeof date === 'number' ? date : Date.parse(date);
  const s = Math.round((Date.now() - d) / 1000);
  if (s < 10) return 'just now';
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const days = Math.round(h / 24);
  if (days < 7) return `${days} d ago`;
  return new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: new Date(d).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
}

/** Re-render every `ms` (for "2 min ago" labels). */
export function useTick(ms = 30000) {
  const [, set] = useState(0);
  useEffect(() => {
    const id = setInterval(() => set((n) => n + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
}
