import fs from 'fs/promises'
import { z } from 'zod/v4'
import pathLib from 'path'

export default {
  name: 'organize_by_type',
  config: {
    title: 'Organize by Type',
    description: 'Organize all files in a directory by their extension',
    inputSchema: {dir: z.string()},
    outputSchema: {}
  },
  handler: async ({dir}) => {
    const items = await fs.readdir(dir)
    for (const item of items) {
      const ext = pathLib.extname(item).replace('.', '') || 'unknown'
      const targetDir = pathLib.join(dir, ext)
      await fs.mkdir(targetDir, {recursive: true})
      await fs.rename(pathLib.join(dir, item), pathLib.join(targetDir, item))
    }
    return {success: true}
  }
}