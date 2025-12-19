import { dirname, resolve } from 'path'
import { fileURLToPath } from 'url'
import { access, writeFile, readFile as getFile } from "fs/promises"

const dir = dirname(fileURLToPath(import.meta.url))
const pathRoot = resolve(dir, '..')

export const pdfPath = resolve(pathRoot, 'asset/test.pdf')
export const textPath = resolve(pathRoot, 'asset/text.txt')
export const indexPath = resolve(pathRoot, 'asset/index.json')

export const saveFile = async (filename, content) => {
  await writeFile(filename, content)
}

export const readFile = async (filename, ...args) => {
  const content = await getFile(filename, ...args)
  return content
}

export const fileExist = async (filename) => {
  return access(filename).then(() => true).catch(() => false)
}