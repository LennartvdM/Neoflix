/**
 * said.mjs — every sentence the code says with say(), sayCount() and <Say>
 * (shared/say.js), read from the files: [{ text, file }].
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createRequire } from 'node:module';

const { parseSync, traverse } = createRequire(import.meta.url)('@babel/core');
const SKIP = new Set(['node_modules', 'dist', 'generated', 'public', 'framer-map', 'travelling', 'test', 'languages']);

function* sources(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (!SKIP.has(e.name)) yield* sources(join(dir, e.name));
    } else if (/\.(js|jsx|mjs)$/.test(e.name)) yield join(dir, e.name);
  }
}

/** The texts an argument can be: a text, or one of two. */
const texts = (node) => (node?.type === 'StringLiteral' ? [node.value] : node?.type === 'ConditionalExpression' ? [...texts(node.consequent), ...texts(node.alternate)] : node?.type === 'LogicalExpression' ? texts(node.right) : []);

export function said(root) {
  const all = [];
  for (const file of sources(root)) {
    const code = readFileSync(file, 'utf8');
    if (!/from ['"][^'"]*\/[sS]ay\.jsx?['"]/.test(code)) continue;
    const add = (list) => list.forEach((text) => all.push({ text, file: relative(root, file) }));
    traverse(parseSync(code, { filename: file, configFile: false, babelrc: false, sourceType: 'module', parserOpts: { plugins: ['jsx'] } }), {
      CallExpression({ node }) {
        if (node.callee.name === 'say') add(texts(node.arguments[0]));
        if (node.callee.name === 'sayCount') add([...texts(node.arguments[1]), ...texts(node.arguments[2])]);
      },
      JSXOpeningElement({ node }) {
        if (node.name.name === 'Say') add(texts(node.attributes.find((a) => a.name?.name === 'text')?.value));
      },
    });
  }
  return all;
}
