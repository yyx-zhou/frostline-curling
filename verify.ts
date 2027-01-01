import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { buildDossier } from './vendor/makefun-game.ts'

const root=process.argv[2]
const other=process.argv[3]
function directory(dir) {
  return readdirSync(dir,{recursive:true,withFileTypes:true}).map(d=>{
    const path=join(d.parentPath,d.name)
    return [path.slice(dir.length+1),d.isDirectory()?'dir':createHash('sha256').update(readFileSync(path)).digest('hex')]
  }).sort(([a],[b])=>a.localeCompare(b))
}
const list=directory(root)
assert.deepEqual(list,directory(other))
assert.deepEqual(directory('game'),directory(join(root,'game')))
assert.deepEqual(directory('screenshots'),directory(join(root,'screenshots')))
const bytes=list.reduce((n,[p,v])=>n+(v==='dir'?0:statSync(join(root,p)).size),0)
assert.ok(list.length<=1000 && bytes<=64*1024**2)
const dossier=readFileSync(join(root,'dossier.json'))
const rebuilt=buildDossier(root,{
  text_max_bytes:163840, screenshots:{max:4,max_bytes:262144},
  game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000
})
assert.deepEqual(dossier,Buffer.from(rebuilt))
assert.ok(dossier.length<=1572864)
console.log('Deterministic output verified',list.length,bytes,'dossier',dossier.length,createHash('sha256').update(dossier).digest('hex'))
