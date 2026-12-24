// node tools/bundle.mjs <outDir>: one shared bundle, so parallel browsers don't race on the webpack cache
import path from 'node:path'; import { bundle } from '@remotion/bundler';
const root = path.resolve(import.meta.dirname, '..'); console.log(await bundle({ entryPoint: path.join(root, 'src/index.ts'), outDir: path.resolve(process.argv[2]) }));
