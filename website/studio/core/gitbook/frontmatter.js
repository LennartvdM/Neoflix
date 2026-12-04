/**
 * frontmatter.js — the YAML header of a GitBook page, minimal and lossless.
 *
 * GitBook writes a tiny subset of YAML: top-level scalars
 * (`description: …`, `icon: …`, `cover: …`, `coverY: 0`), folded
 * scalars (`description: >-` + indented lines) and one nested map
 * (`layout:` → `title:` → `visible: true`). This reads that subset and
 * writes changes back while leaving every untouched line as it was.
 */

export function splitFrontmatter(raw) {
  const src = String(raw || '');
  if (!src.startsWith('---\n') && !src.startsWith('---\r\n')) return { fm: null, body: src, bodyOffset: 0 };
  const end = src.indexOf('\n---', 3);
  if (end === -1) return { fm: null, body: src, bodyOffset: 0 };
  let after = end + 4;
  // the closing fence's own newline belongs to the front matter
  if (src[after] === '\r') after++;
  if (src[after] === '\n') after++;
  const inner = src.slice(src.indexOf('\n') + 1, end + 1);
  return { fm: inner, body: src.slice(after), bodyOffset: after, fmBlock: src.slice(0, after) };
}

function unquote(v) {
  const s = v.trim();
  if (s.startsWith('"') && s.endsWith('"') && s.length >= 2) {
    try { return JSON.parse(s); } catch { return s.slice(1, -1); }
  }
  if (s.startsWith("'") && s.endsWith("'") && s.length >= 2) return s.slice(1, -1).replace(/''/g, "'");
  return s;
}

function scalar(v) {
  const s = unquote(v);
  if (/^(true|false)$/.test(s) && !/^["']/.test(v.trim())) return s === 'true';
  if (/^-?\d+(\.\d+)?$/.test(s) && !/^["']/.test(v.trim())) return Number(s);
  return s;
}

/** Parse the inner text of a front matter block into a plain object. */
export function parseFrontmatter(inner) {
  const data = {};
  if (!inner) return data;
  const lines = inner.replace(/\r/g, '').split('\n');
  const stack = [{ indent: -1, obj: data }];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const m = line.match(/^(\s*)([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const indent = m[1].length;
    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) stack.pop();
    const parent = stack[stack.length - 1].obj;
    const key = m[2];
    const rest = m[3];
    if (/^[>|][+-]?\s*$/.test(rest)) {
      // block scalar: following lines indented deeper
      const folded = rest.startsWith('>');
      const parts = [];
      while (i + 1 < lines.length && (lines[i + 1].trim() === '' || lines[i + 1].match(/^(\s*)/)[1].length > indent)) {
        parts.push(lines[++i].trim());
      }
      parent[key] = folded ? parts.join(' ').replace(/\s+/g, ' ').trim() : parts.join('\n');
    } else if (rest === '') {
      parent[key] = {};
      stack.push({ indent, obj: parent[key] });
    } else {
      parent[key] = scalar(rest);
    }
  }
  return data;
}

function needsQuote(s) {
  return (
    s === '' ||
    /^[\s'"{}[\]>|*&!%@#`,?:-]/.test(s) ||
    /:\s|\s#|:$/.test(s) ||
    /^(true|false|null|~|-?\d+(\.\d+)?)$/i.test(s) ||
    /\s$/.test(s)
  );
}

export function yamlScalar(v) {
  if (typeof v === 'boolean' || typeof v === 'number') return String(v);
  const s = String(v ?? '');
  return needsQuote(s) ? JSON.stringify(s) : s;
}

function emit(obj, indent = '') {
  let out = '';
  for (const [k, v] of Object.entries(obj)) {
    if (v == null) continue;
    if (typeof v === 'object') out += `${indent}${k}:\n${emit(v, `${indent}  `)}`;
    else out += `${indent}${k}: ${yamlScalar(v)}\n`;
  }
  return out;
}

/**
 * Write `data` back over the original front matter text, touching only
 * keys whose value changed. Returns the full block including fences, or
 * '' when there is nothing left to write.
 */
export function writeFrontmatter(originalInner, data) {
  const before = parseFrontmatter(originalInner || '');
  const lines = (originalInner || '').replace(/\r/g, '').split('\n');
  if (lines[lines.length - 1] === '') lines.pop();

  // Map top-level keys to their line ranges in the original.
  const ranges = {};
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^([A-Za-z0-9_-]+)\s*:/);
    if (!m) continue;
    let j = i + 1;
    while (j < lines.length && (lines[j].trim() === '' || /^\s/.test(lines[j]))) j++;
    ranges[m[1]] = [i, j];
  }

  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const replacements = [];
  for (const key of Object.keys(ranges)) {
    if (!(key in data) || data[key] == null || data[key] === '') replacements.push({ range: ranges[key], text: [] });
    else if (!same(before[key], data[key])) replacements.push({ range: ranges[key], text: emit({ [key]: data[key] }).trimEnd().split('\n') });
  }
  replacements.sort((a, b) => b.range[0] - a.range[0]);
  for (const r of replacements) lines.splice(r.range[0], r.range[1] - r.range[0], ...r.text);
  for (const [key, v] of Object.entries(data)) {
    if (key in ranges || v == null || v === '') continue;
    lines.push(...emit({ [key]: v }).trimEnd().split('\n'));
  }
  const inner = lines.filter((l, i, a) => !(l === '' && i === a.length - 1)).join('\n');
  return inner.trim() ? `---\n${inner}\n---\n` : '';
}
