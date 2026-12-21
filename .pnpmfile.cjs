// The site compiles with TypeScript 7 (package.json), whose package no longer ships the compiler API that
// `astro check` runs on: @astrojs/check 0.9.12 and the @volar packages under it take typescript as a peer
// (^5 || ^6, and < 7). Here @astrojs/check gets its own TypeScript 6 as a dependency in place of that peer, so the
// checker and every @volar peer below it resolve to 6.0.3 while the project's tsc stays 7.1.2. An override or a
// packageExtensions entry cannot do this: pnpm resolves a name that is also a peer as the peer.
// Remove this when @astrojs/check accepts typescript 7.
const CHECKER_TS = 'npm:typescript@6.0.3';
module.exports = {
  hooks: {
    readPackage(pkg) {
      if (pkg.name === '@astrojs/check' && pkg.peerDependencies?.typescript) {
        delete pkg.peerDependencies.typescript;
        pkg.dependencies = { ...pkg.dependencies, typescript: CHECKER_TS };
      }
      return pkg;
    },
  },
};
