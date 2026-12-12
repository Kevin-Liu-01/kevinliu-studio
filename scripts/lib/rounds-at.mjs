// Read-only files of the rounds at one commit, straight from the rounds' git objects (no export, no checkout), for tests
// that check this site's rewrites against a battle or cards commit before its pin moves. Returns null where the rounds'
// checkout or the commit is not at hand (CI, Vercel), so such a test skips.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const ROUNDS_GIT = path.join(os.homedir(), 'Documents/ChatGPT/portfolio-design-rounds/2026-10-30');

/** @param {string} commit @param {string} [git] */
export function roundsAt(commit, git = ROUNDS_GIT) {
  /** @param {string[]} args @param {string} [input] */
  const run = (args, input) => execFileSync('git', ['-C', git, ...args], { input, maxBuffer: 1 << 30, stdio: ['pipe', 'pipe', 'ignore'] });
  try {
    if (!fs.existsSync(git)) return null;
    run(['cat-file', '-e', `${commit}^{commit}`]);
  } catch { return null; }
  /** @type {Map<string, Buffer>} */
  const cache = new Map();
  return {
    commit,
    /** Paths under `dir` at the commit, relative to `dir`. @param {string} dir */
    ls(dir) {
      const out = run(['ls-tree', '-r', '-z', '--name-only', '--full-tree', commit, '--', dir]).toString('utf8');
      return out.split('\0').filter(Boolean).map((f) => f.slice(dir.length + 1));
    },
    /** Each file's bytes, read in one `git cat-file --batch`. @param {string[]} files paths from the rounds' root */
    read(files) {
      const want = files.filter((f) => !cache.has(f));
      if (want.length) {
        const out = run(['cat-file', '--batch'], want.map((f) => `${commit}:${f}`).join('\n') + '\n');
        let at = 0;
        for (const f of want) {
          const nl = out.indexOf(10, at);
          const head = out.subarray(at, nl).toString('utf8').split(' ');
          if (head[1] === 'missing') throw new Error(`${commit}:${f} is missing`);
          const size = Number(head[2]);
          cache.set(f, out.subarray(nl + 1, nl + 1 + size));
          at = nl + 1 + size + 1;
        }
      }
      return files.map((f) => /** @type {Buffer} */ (cache.get(f)));
    },
    /** One file's text. @param {string} file */
    text(file) { return /** @type {Buffer} */ (this.read([file])[0]).toString('utf8'); },
  };
}
