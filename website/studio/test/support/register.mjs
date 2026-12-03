// Loads Studio app code under plain Node: `node --import ./support/register.mjs`.
import { register } from 'node:module';
register('./vite-env-hooks.mjs', import.meta.url);
