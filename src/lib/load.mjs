// A module read from disk at build (the synced rounds' vendor files), imported by its file URL. The bundler leaves
// this import to Node at build time rather than trying to bundle a path it cannot know ahead.
import { pathToFileURL } from 'node:url';

/** @param {string} file an absolute path */
export const load = (file) => import(/* turbopackIgnore: true */ /* webpackIgnore: true */ pathToFileURL(file).href);
