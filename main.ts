import { cpSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { buildDossier } from './vendor/makefun-game.ts'

const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output')
const sourceRoot = import.meta.dirname
const photos = readdirSync(resolve(sourceRoot, 'screenshots'))
if (photos.length < 3 || photos.length > 4) throw Error('Expected three or four match captures')

mkdirSync(destination, {recursive:true})
for (const directory of ['game', 'screenshots']) {
  const source = resolve(sourceRoot, directory)
  cpSync(source, resolve(destination, directory), {recursive:true, force:true})
}

const packet = buildDossier(destination, {
  game_max_files: 993,
  game_max_bytes: 48 * 1024 ** 2,
  game_path_max_bytes: 1000,
  text_max_bytes: 160 * 1024,
  screenshots: {max:4, max_bytes:256 * 1024}
})
writeFileSync(resolve(destination, 'dossier.json'), packet)
