import { build, context } from 'esbuild'
import { copyFile } from 'node:fs/promises'
const options = {
  entryPoints: ['web/main.jsx'],
  outdir: 'public',
  entryNames: 'app',
  bundle: true,
  minify: true,
  jsx: 'automatic',
  target: ['es2021'],
  external: ['/discover.webp', '/profiles.webp', '/people.webp', '/inter.woff2'],
  legalComments: 'inline',
}
await copyFile(
  'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  'public/inter.woff2',
)

if (process.argv.includes('--watch')) {
  const watcher = await context({ ...options, logLevel: 'info' })
  await watcher.watch()
  console.log('Watching web/ for changes. Refresh your browser after saving.')
} else {
  await build(options)
}
