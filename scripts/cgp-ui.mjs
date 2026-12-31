import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, watchFile, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'

const root = fileURLToPath(new URL('../', import.meta.url))
const out = resolve(root, existsSync(resolve(root,'src/app/(payload)')) ? 'src/shared/cgp' : 'shared/cgp')
const artifact = process.env.CGP_UI_ARTIFACT
const publisher = resolve(process.env.CGP_DESIGN_SYSTEM_DIR || resolve(root,'../../web/cgp-design-system'), 'tools/ui-release.mjs')
const linked = !artifact && (!process.env.CI || process.env.CGP_DESIGN_SYSTEM_DIR) && existsSync(publisher)
const cli = process.argv[2] !== 'dev'
const mode = cli ? process.argv[2] || 'check' : linked ? 'watch' : 'ensure'
if (!['check','sync','watch','ensure'].includes(mode)) throw Error('Unsupported UI command')
const legacy = ['Admin.tsx','Button.tsx','admin.css','controls.tsx','controls.css','theme.css']
const readerFiles = [...legacy,'Reader.tsx','reader.css']
const channelFiles = [...readerFiles,'ChannelTabs.tsx','channel-tabs.css']
const pageHeaderFiles = [...channelFiles,'PageHeader.tsx','page-header.css']
const names = [...pageHeaderFiles,'Switch.tsx','switch.css']
const currentKeys = manifest => manifest.files['Switch.tsx'] ? names :
  manifest.files['PageHeader.tsx'] ? pageHeaderFiles :
  manifest.files['ChannelTabs.tsx'] ? channelFiles :
  manifest.files['Reader.tsx'] ? readerFiles : legacy
const hash = text => createHash('sha256').update(text).digest('hex')
const read = path => readFileSync(path,'utf8')
function snapshot(dir, allowLegacy = false) {
  const manifest = JSON.parse(read(resolve(dir,'manifest.json')))
  const keys = allowLegacy ? currentKeys(manifest) : names
  const files = Object.fromEntries(keys.map(name => [name, read(resolve(dir,name))]))
  return { manifest, files }
}
function validate({manifest,files}, keys = names) {
  if (manifest.schema !== 1 || hash(JSON.stringify(manifest.files)) !== manifest.revision ||
      Object.keys(manifest.files).length !== keys.length) throw Error('Invalid CGP UI manifest')
  for (const name of keys) {
    if (!files[name] || hash(files[name]) !== manifest.files[name]) throw Error('CGP UI drift: '+name)
  }
}
if (mode === 'watch') {
  if (!linked) throw Error('Watch requires a local CGP design system')
  const { sources } = await import(pathToFileURL(publisher))
  let timer
  for (const file of sources) watchFile(file,{interval:750,persistent:cli},()=>{
    clearTimeout(timer)
    timer = setTimeout(()=>{
      try { execFileSync(process.execPath,[fileURLToPath(import.meta.url),'sync'],{stdio:'inherit'}) }
      catch { console.error('CGP UI sync failed. Fix the source and save again.') }
    },200)
  })
}
if (mode === 'sync' && !artifact && !linked) throw Error('Set CGP_DESIGN_SYSTEM_DIR or CGP_UI_ARTIFACT')
const next = artifact ? snapshot(artifact) : linked ? (await import(pathToFileURL(publisher))).release() : snapshot(out)
validate(next)
const {manifest,files} = next
if (process.env.CGP_UI_REVISION && process.env.CGP_UI_REVISION !== manifest.revision) throw Error('Unexpected CGP UI revision')
if (existsSync(resolve(out,'manifest.json'))) {
  const current = snapshot(out, true)
  validate(current, currentKeys(current.manifest))
  if (mode === 'check' && current.manifest.revision !== manifest.revision) throw Error('Outdated CGP UI. Run npm run ui:sync')
} else if (mode === 'check') throw Error('Missing CGP UI snapshot')
if (mode !== 'check' && (linked || artifact)) {
  mkdirSync(out,{recursive:true})
  for (const [name,body] of Object.entries({...files,'manifest.json':JSON.stringify(manifest,null,2)+'\n'})) {
    const path = resolve(out,name)
    if (existsSync(path) && read(path) === body) continue
    const temp = path+'.'+process.pid+'.tmp'
    writeFileSync(temp, body)
    renameSync(temp,path)
  }
}
console.log('CGP UI',root,manifest.revision)

if (!cli) {
  // Run Next in this process so child workers do not inherit a preload hook.
  process.argv[1] = resolve(root,'node_modules/next/dist/bin/next')
  await import(pathToFileURL(process.argv[1]))
}
