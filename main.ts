import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { buildDossier } from './vendor/makefun-game.ts'

const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output')
const limits = {
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 }
}

function copyTree(name: string) {
  const source = resolve(import.meta.dirname, name)
  const target = resolve(destination, name)
  cpSync(source, target, { recursive: true })
}

function checkFrame(file: string) {
  const image = readFileSync(file)
  if (image.length > limits.screenshots.max_bytes) {
    throw new Error('JPEG exceeds 256 KiB in ' + file)
  }
  if (image.readUInt16BE(0) !== 0xffd8 || image.readUInt16BE(image.length-2) !== 0xffd9) {
    throw new Error('Incomplete JPEG in ' + file)
  }
  // Skip metadata and tables to find the baseline or progressive frame header.
  let offset = 2
  while (offset + 9 < image.length && image[offset] === 255) {
    while (image[offset] === 255) offset++
    const marker = image[offset++]
    if (marker === 0xda) break
    const size = image.readUInt16BE(offset)
    if (size < 2 || offset + size > image.length) break
    if ([0xc0, 0xc1, 0xc2].includes(marker) && size >= 8) {
      const height = image.readUInt16BE(offset + 3)
      const width = image.readUInt16BE(offset + 5)
      if (Math.min(width, height) < 480 || Math.max(width, height) > 1280) {
        throw new Error('Invalid screenshot dimensions in ' + file)
      }
      return
    }
    offset += size
  }
  throw new Error('Missing JPEG frame header in ' + file)
}

const shots = resolve(import.meta.dirname, 'screenshots')
const expected = ['1-fly.jpg', '2-title.jpg', '3-land.jpg', '4-end.jpg']
if (readdirSync(shots).sort().join('/') !== expected.join('/')) {
  throw new Error('Expected four numbered views with the chase view first')
}
for (const name of expected) checkFrame(resolve(shots, name))

mkdirSync(destination, { recursive: true })
copyTree('game')
copyTree('screenshots')
const bytes = buildDossier(destination, limits)
if (bytes.length > 1536 * 1024) {
  throw new RangeError('Dossier exceeds 1.5 MiB')
}
writeFileSync(resolve(destination, 'dossier.json'), bytes)
