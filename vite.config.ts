import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const project = fileURLToPath(new URL('.', import.meta.url))

function guideFiles(directory: string): string[] {
  return readdirSync(resolve(project, directory), { withFileTypes: true }).flatMap((entry) => {
    const path = directory + '/' + entry.name
    return entry.isDirectory() ? guideFiles(path) : [path]
  })
}

export default defineConfig({
  plugins: [
    vue(),
    {
      name: 'include-template-guides',
      apply: 'build',
      generateBundle() {
        for (const path of ['README.md', ...guideFiles('docs')]) {
          this.emitFile({ type: 'asset', fileName: path, source: readFileSync(resolve(project, path)) })
        }
      },
    },
  ],
})

