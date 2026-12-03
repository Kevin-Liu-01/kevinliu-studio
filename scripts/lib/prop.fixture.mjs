// A planted failing property for prop.test.mjs, which runs this file in its own process to read what a failure prints.
// `pnpm test` never runs it directly: the name does not end in .test.mjs.
import { property, array, int } from './prop.mjs';

property('planted: no element reaches 990', array(int(0, 1000)), (xs) => xs.every((x) => x < 990));
