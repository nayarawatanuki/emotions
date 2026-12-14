import { copyFile, mkdir } from 'node:fs/promises'

const dist = new URL('../dist/', import.meta.url)
for (const route of ['child', 'child/login', 'login', 'workspace', 'mapa']) {
  const directory = new URL(route + '/', dist)
  await mkdir(directory, { recursive: true })
  await copyFile(new URL('index.html', dist), new URL('index.html', directory))
}
