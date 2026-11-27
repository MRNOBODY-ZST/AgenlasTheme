export async function zipFiles(items: { name: string; blob: Blob }[]): Promise<Blob> {
  const { zipSync } = await import('fflate')
  const entries: Record<string, Uint8Array> = Object.create(null)
  for (const item of items) entries[item.name] = new Uint8Array(await item.blob.arrayBuffer())
  const archive = zipSync(entries, { level: 0 })
  return new Blob([new Uint8Array(archive)], { type: 'application/zip' })
}
