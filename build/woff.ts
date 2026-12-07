import { inflateSync } from 'node:zlib'

/**
 * Converts a WOFF 1.0 font to a plain TrueType/OpenType buffer.
 * The OG-image renderer (resvg) needs sfnt fonts, while @fontsource ships WOFF.
 */
export function woffToSfnt(woff: Buffer): Buffer {
  if (woff.toString('ascii', 0, 4) !== 'wOFF') throw new Error('Not a WOFF 1.0 file')
  const flavor = woff.readUInt32BE(4)
  const numTables = woff.readUInt16BE(12)

  const tables: { tag: string; checksum: number; data: Buffer }[] = []
  for (let i = 0; i < numTables; i++) {
    const base = 44 + i * 20
    const tag = woff.toString('ascii', base, base + 4)
    const offset = woff.readUInt32BE(base + 4)
    const compLength = woff.readUInt32BE(base + 8)
    const origLength = woff.readUInt32BE(base + 12)
    const checksum = woff.readUInt32BE(base + 16)
    const raw = woff.subarray(offset, offset + compLength)
    const data = compLength < origLength ? inflateSync(raw) : Buffer.from(raw)
    tables.push({ tag, checksum, data })
  }

  const entrySelector = Math.floor(Math.log2(numTables))
  const searchRange = 2 ** entrySelector * 16
  const rangeShift = numTables * 16 - searchRange

  const headerSize = 12 + numTables * 16
  const padded = (n: number) => (n + 3) & ~3
  const total = headerSize + tables.reduce((s, t) => s + padded(t.data.length), 0)
  const out = Buffer.alloc(total)

  out.writeUInt32BE(flavor, 0)
  out.writeUInt16BE(numTables, 4)
  out.writeUInt16BE(searchRange, 6)
  out.writeUInt16BE(entrySelector, 8)
  out.writeUInt16BE(rangeShift, 10)

  let dataOffset = headerSize
  tables.forEach((t, i) => {
    const rec = 12 + i * 16
    out.write(t.tag, rec, 4, 'ascii')
    out.writeUInt32BE(t.checksum, rec + 4)
    out.writeUInt32BE(dataOffset, rec + 8)
    out.writeUInt32BE(t.data.length, rec + 12)
    t.data.copy(out, dataOffset)
    dataOffset += padded(t.data.length)
  })
  return out
}
