import { cp, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { projectRoot } from './vite-options.mjs'

const electronDist = path.join(projectRoot, 'node_modules', 'electron', 'dist')
const outputRoot = path.join(projectRoot, 'steam-build', 'win-unpacked')
const resourcesDir = path.join(outputRoot, 'resources')
const appDir = path.join(resourcesDir, 'app')

await rm(outputRoot, { recursive: true, force: true })
await mkdir(outputRoot, { recursive: true })
await cp(electronDist, outputRoot, { recursive: true })

const electronExe = path.join(outputRoot, 'electron.exe')
const growupExe = path.join(outputRoot, 'GROWUP.exe')
await rename(electronExe, growupExe)

await mkdir(appDir, { recursive: true })
await cp(path.join(projectRoot, 'dist'), path.join(appDir, 'dist'), { recursive: true })
await cp(path.join(projectRoot, 'dist-electron'), path.join(appDir, 'dist-electron'), { recursive: true })

const sourcePackage = JSON.parse(await readFile(path.join(projectRoot, 'package.json'), 'utf8'))
await writeFile(path.join(appDir, 'package.json'), JSON.stringify({
  name: sourcePackage.name,
  productName: 'GROW UP',
  version: sourcePackage.version,
  main: 'dist-electron/main/index.js',
}, null, 2))

console.log(`Steam build ready: ${outputRoot}`)
