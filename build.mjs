import { build } from 'esbuild'
import { copyFile } from 'node:fs/promises'
await build({
  entryPoints: ['web/main.jsx'],
  outdir: 'public',
  entryNames: 'app',
  bundle: true,
  minify: true,
  jsx: 'automatic',
  target: ['es2021'],
  external: ['/people.webp', '/inter.woff2'],
  legalComments: 'inline',
})
await copyFile(
  'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  'public/inter.woff2',
)
