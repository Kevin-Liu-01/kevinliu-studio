// Checks that docs/bugs.md has a row for every fix commit in this repository: every commit on any branch whose message
// says "fix", "revert" or "no longer" (any case). Not part of the build, since a branch's new fix commit is unledgered
// until someone classifies it; run it before a release or after a merge.
//   node scripts/bugs-ledger.mjs     exit 1 and list each commit with no row
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const ledger = fs.readFileSync(new URL('../docs/bugs.md', import.meta.url), 'utf8');
const rows = new Set([...ledger.matchAll(/^\| ([0-9a-f]{7,12}) \|/gm)].map((m) => m[1]));
const log = execFileSync('git', ['log', '--all', '-i', '--grep=fix', '--grep=revert', '--grep=no longer', '--format=%h %s'],
  { maxBuffer: 1 << 26 }).toString().trim().split('\n').filter(Boolean);
const missing = log.filter((l) => !rows.has(l.split(' ')[0]));
console.log(`bugs-ledger: ${log.length} fix commits, ${log.length - missing.length} with a row, ${missing.length} without`);
for (const l of missing) console.log(`  ${l}`);
process.exitCode = missing.length ? 1 : 0;
