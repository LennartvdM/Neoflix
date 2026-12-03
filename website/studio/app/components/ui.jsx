/**
 * ui.jsx — the Studio's small component kit. Styling lives in studio.css
 * (`st-` classes); these add behaviour: positioning, focus, keyboard.
 */
import React, { createContext, forwardRef, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { computePosition, autoUpdate, flip, shift, offset, size } from '@floating-ui/dom';
import { X, Check, AlertTriangle, Info, CheckCircle2 } from 'lucide-react';
import { useStore } from '../state/store.js';
import { toasts, dismissToast } from './toast.js';

export { toast } from './toast.js';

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
  try {
    const u = new URL(url, window.location.origin);
    if (u.origin === window.location.origin) return u.href;
    if (u.hostname === 'avatars.githubusercontent.com') return `/studio-api/avatars${u.pathname}${u.search}`;
  } catch {
    /* not a URL */
  }
  return null;
}

export function Avatar({ user, size = 24 }) {
  const [failed, setFailed] = useState(false);
  const initials = (user?.name || user?.login || '?')
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const src = !failed && user?.avatarUrl ? avatarSrc(user.avatarUrl) : null;
  return (
    <span className="st-avatar" style={{ width: size, height: size, fontSize: size * 0.42 }} title={user?.name || user?.login}>
      {src ? <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} /> : initials}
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
  return (
    <div className="st-segmented" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)} title={o.title}>
          {o.icon && <o.icon size={14} />}
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A textarea that grows with its content (titles, descriptions). */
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
// Floating: Popover, Menu, Tooltip
// ---------------------------------------------------------------------------

/** Position `floating` against `anchor` (an element or a virtual {getBoundingClientRect}). */
export function useFloating(anchor, floating, { placement = 'bottom-start', open = true, gap = 6, matchWidth = false } = {}) {
  useLayoutEffect(() => {
    if (!open || !anchor || !floating) return;
    const update = () =>
      computePosition(anchor, floating, {
        placement,
        strategy: 'fixed',
        middleware: [
          offset(gap),
          flip({ padding: 8 }),
          shift({ padding: 8 }),
          size({
            padding: 8,
            apply({ availableHeight, rects, elements }) {
              elements.floating.style.maxHeight = `${Math.max(160, Math.min(480, availableHeight))}px`;
              if (matchWidth) elements.floating.style.minWidth = `${rects.reference.width}px`;
            },
          }),
        ],
      }).then(({ x, y }) => {
        Object.assign(floating.style, { left: `${x}px`, top: `${y}px` });
      });
    if (anchor instanceof Element) return autoUpdate(anchor, floating, update);
    update();
    const id = setInterval(update, 200);
    return () => clearInterval(id);
  }, [anchor, floating, placement, open, gap, matchWidth]);
}

/**
 * <Popover anchor={el} open onClose>…</Popover>
 * Closes on Escape and outside click; focus moves in and back.
 */
export function Popover({ anchor, open, onClose, placement, children, className = 'st-popover', role = 'dialog', label, autoFocus = true, matchWidth, style }) {
  const [el, setEl] = useState(null);
  useFloating(anchor, el, { placement, open, matchWidth });
  useEffect(() => {
    if (!open || !el) return;
    const prev = document.activeElement;
    if (autoFocus) {
      const first = el.querySelector('[data-autofocus], input, textarea, select, button, [tabindex]');
      (first || el).focus({ preventScroll: true });
    }
    const onDown = (e) => {
      if (el.contains(e.target)) return;
      if (anchor instanceof Element && anchor.contains(e.target)) return;
      onClose?.();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      }
    };
    document.addEventListener('pointerdown', onDown, true);
    el.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      el.removeEventListener('keydown', onKey);
      if (autoFocus && prev && document.contains(prev) && el.contains(document.activeElement)) prev.focus?.({ preventScroll: true });
    };
  }, [open, el, anchor, onClose, autoFocus]);
  if (!open) return null;
  return createPortal(
    <div ref={setEl} className={className} role={role} aria-label={label} tabIndex={-1} style={{ left: -9999, top: -9999, ...style }}>
      {children}
    </div>,
    document.body,
  );
}

const MenuCtx = createContext(null);

/**
 * <Menu trigger={(props) => <IconButton {...props} …/>} items={[…]} />
 * items: { label, icon, onSelect, tone, shortcut, desc, checked, disabled } | 'sep' | { heading }
 */
export function Menu({ trigger, items, placement = 'bottom-start', onOpenChange, label = 'Menu' }) {
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState(null);
  const [active, setActive] = useState(-1);
  const list = (typeof items === 'function' ? (open ? items() : []) : items).filter(Boolean);
  const selectable = list.map((it, i) => (typeof it === 'object' && it.onSelect && !it.disabled ? i : -1)).filter((i) => i >= 0);
  const close = useCallback(() => {
    setOpen(false);
    onOpenChange?.(false);
  }, [onOpenChange]);
  const toggle = (e) => {
    e?.stopPropagation?.();
    setOpen((o) => {
      onOpenChange?.(!o);
      return !o;
    });
    setActive(-1);
  };
  const onKeyDown = (e) => {
    if (!selectable.length) return;
    const pos = selectable.indexOf(active);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive(selectable[(pos + 1) % selectable.length]);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(selectable[(pos - 1 + selectable.length) % selectable.length]);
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
        <div onKeyDown={onKeyDown} tabIndex={-1} data-autofocus style={{ outline: 'none' }}>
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
                data-tone={it.tone}
                data-active={active === i || undefined}
                disabled={it.disabled}
                onMouseEnter={() => setActive(i)}
                onClick={(e) => {
                  e.stopPropagation();
                  close();
                  it.onSelect?.();
                }}
                style={it.disabled ? { opacity: 0.45, cursor: 'default' } : undefined}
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

export function Tooltip({ label, shortcut, children, placement = 'bottom' }) {
  const [anchor, setAnchor] = useState(null);
  const [show, setShow] = useState(false);
  const [el, setEl] = useState(null);
  const timer = useRef(null);
  useFloating(anchor, el, { placement, open: show, gap: 6 });
  const child = React.Children.only(children);
  const on = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShow(true), 450);
  };
  const off = () => {
    clearTimeout(timer.current);
    setShow(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const ref = (node) => {
    setAnchor(node);
    const r = child.ref;
    if (typeof r === 'function') r(node);
    else if (r) r.current = node;
  };
  return (
    <>
      {React.cloneElement(child, {
        ref,
        onMouseEnter: (e) => (on(), child.props.onMouseEnter?.(e)),
        onMouseLeave: (e) => (off(), child.props.onMouseLeave?.(e)),
        onFocus: (e) => (e.target.matches?.(':focus-visible') && on(), child.props.onFocus?.(e)),
        onBlur: (e) => (off(), child.props.onBlur?.(e)),
        onPointerDown: (e) => (off(), child.props.onPointerDown?.(e)),
      })}
      {show &&
        createPortal(
          <div ref={setEl} className="st-tooltip" role="tooltip" style={{ left: -9999, top: -9999 }}>
            {label}
            {shortcut && <Kbd>{shortcut}</Kbd>}
          </div>,
          document.body,
        )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Dialogs
// ---------------------------------------------------------------------------

export function Dialog({ open, onClose, title, children, footer, size, icon: Icon, labelledBy }) {
  const ref = useRef(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement;
    const el = ref.current;
    const first = el?.querySelector('[data-autofocus]') || el?.querySelector('input, textarea, select, button:not([data-close])');
    (first || el)?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      }
      if (e.key === 'Tab' && el) {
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
    el?.addEventListener('keydown', onKey);
    return () => {
      el?.removeEventListener('keydown', onKey);
      if (prev && document.contains(prev)) prev.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="st-overlay" onPointerDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div ref={ref} className="st-dialog" data-size={size} role="dialog" aria-modal="true" aria-labelledby={labelledBy || id} tabIndex={-1}>
        {title != null && (
          <div className="st-dialog-head">
            {Icon && <Icon size={18} />}
            <h2 className="st-dialog-title" id={id}>
              {title}
            </h2>
            <IconButton icon={X} label="Close" onClick={onClose} data-close />
          </div>
        )}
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
  return (
    <DialogHost.Provider value={ask}>
      {children}
      <Dialog
        open={!!req}
        onClose={() => done(req?.prompt ? null : false)}
        title={req?.title}
        icon={req?.tone === 'danger' ? AlertTriangle : undefined}
        footer={
          <>
            <Button variant="ghost" onClick={() => done(req?.prompt ? null : false)}>
              {req?.cancelLabel || 'Cancel'}
            </Button>
            <Button
              variant={req?.tone === 'danger' ? 'danger' : 'primary'}
              onClick={() => done(req?.prompt ? value : true)}
              disabled={req?.prompt && req?.required !== false && !String(value).trim()}
            >
              {req?.confirmLabel || 'OK'}
            </Button>
          </>
        }
      >
        {req?.message && <div style={{ color: 'var(--st-text-2)', marginBottom: req?.prompt ? 12 : 0 }}>{req.message}</div>}
        {req?.prompt && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (req.required === false || String(value).trim()) done(value);
            }}
          >
            <input className="st-input" data-autofocus value={value} placeholder={req.placeholder} onChange={(e) => setValue(e.target.value)} />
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
    <div className="st-toasts" role="status" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} className="st-toast" data-tone={t.tone}>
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
