// Netlify Function: Google sign-in for the Studio and the gate that does its
// GitHub work. All the logic, and why, is in ../gate.js; STUDIO.md ("Sign in
// with Google") lists the environment variables it reads.
import { createGate } from '../gate.js';

const gate = createGate({ env: process.env });

export default (req) => gate.handle(req);

export const config = {
  path: ['/studio-api/google/*', '/studio-api/gate/*'],
};
