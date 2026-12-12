import { build } from 'esbuild'
import { cpSync as copy, mkdirSync } from 'node:fs'
const out = 'dist/'
mkdirSync(out + 'model', { recursive: true })
for (const file of [
  'presentation/images',
  'presentation/index.html',
  'presentation/pitch.css',
  'model/index.html',
  'style.css',
  'mark.svg',
  'index.html',
])
  copy(file, out + file, { recursive: true })
const font = 'node_modules/@fontsource-variable/dm-sans/'
copy(font + 'files/dm-sans-latin-wght-normal.woff2', out + 'dm.woff2')
copy(font + 'LICENSE', out + 'dm-sans-license.txt')
copy('node_modules/three/LICENSE', out + 'three-license.txt')
await build({
  entryPoints: ['model/studio.js'],
  bundle: true,
  minify: true,
  outfile: out + 'model/studio.js',
})
import { readFileSync, writeFileSync } from 'node:fs'
const samples = JSON.parse(
  readFileSync('../../artifacts/examples/synthetic-measurements.json'),
)
if (!samples.every((row) => row.synthetic === true))
  throw Error('Expected synthetic examples')
writeFileSync(
  out + 'presentation/samples.js',
  'const samples=' +
    JSON.stringify(
      samples.map((row) => ({
        eye: row.eye,
        time: row.captured_at.slice(11, 16),
        value: row.iop_estimate_mmhg,
        reason: row.quality_reasons[0],
      })),
    ),
)
const serif = 'node_modules/@fontsource/instrument-serif/'
copy(
  serif + 'files/instrument-serif-latin-400-italic.woff2',
  out + 'serif.woff2',
)
copy(serif + 'LICENSE', out + 'instrument-license.txt')
await build({
  entryPoints: ['presentation/pitch.js'],
  bundle: true,
  format: 'esm',
  splitting: true,
  minify: true,
  outdir: out + 'presentation',
})
