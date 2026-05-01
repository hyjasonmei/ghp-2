import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const htmlPath = resolve(here, '../../prototype/GHP Portal Standalone.html')
const outPath = resolve(here, '../public/logo.png')

const html = readFileSync(htmlPath, 'utf8')
const uuid = '90bacf06-b9c2-430c-b278-243b75eb0cd1'
const idx = html.indexOf(`"${uuid}":{`)
if (idx < 0) {
  console.error('uuid not found')
  process.exit(1)
}
const dataKey = '"data":"'
const dataStart = html.indexOf(dataKey, idx) + dataKey.length
const dataEnd = html.indexOf('"', dataStart)
const b64 = html.slice(dataStart, dataEnd)
const buf = Buffer.from(b64, 'base64')
console.log('base64 length:', b64.length, '→ decoded:', buf.length, 'bytes; header:', buf.slice(0, 8).toString('hex'))
writeFileSync(outPath, buf)
console.log('wrote', outPath)
