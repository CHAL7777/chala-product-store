#!/usr/bin/env node
/**
 * Dependency guard — blocks known-malicious npm packages.
 *
 * Runs automatically before `npm install` / `npm ci` (preinstall) and before
 * `npm run dev` / `npm run build`, locally and on Vercel. If a blocked package
 * shows up again (old commit, copied package.json, bad merge), the command
 * fails before any of its code can run.
 *
 * To block another package, add it to BLOCKED with the advisory reference.
 */
import fs from 'node:fs';
import path from 'node:path';

const BLOCKED = {
  'tailwind-animationpack':
    'MAL-2026-12220 — hidden loader downloads and runs remote code (installed a clipboard/screenshot stealer on this machine in Aug 2026)',
};

const root = process.cwd();
const hits = [];

for (const file of ['package.json', 'package-lock.json']) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) continue;
  const text = fs.readFileSync(full, 'utf8');
  for (const name of Object.keys(BLOCKED)) {
    if (text.includes(`"${name}"`) || text.includes(`node_modules/${name}"`)) hits.push({ where: file, name });
  }
}

for (const name of Object.keys(BLOCKED)) {
  if (fs.existsSync(path.join(root, 'node_modules', name))) hits.push({ where: 'node_modules', name });
}

if (hits.length) {
  console.error('\n⛔  Blocked malicious dependency detected — refusing to continue.\n');
  for (const { where, name } of hits) console.error(`   • ${name} (in ${where}): ${BLOCKED[name]}`);
  console.error('\n   Remove it from package.json / package-lock.json and delete node_modules/<name>, then retry.\n');
  process.exit(1);
}
