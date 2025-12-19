import fs from 'fs/promises'
import { z } from 'zod/v4'
import pathLib from 'path'

export default {
  name: 'organize_by_date',
  config: {
    title: 'Organize by Date',
    description: 'Organize all files in a directory by last modified date(YYYY-MM).',
    inputSchema: {dir: z.string()},
    outputSchema: {}
  },
  handler: async ({dir}) => {
    const items = await fs.readdir(dir)
    for (const item of items) {
      const filepath = pathLib.join(dir, item)
      const stat = await fs.stat(filepath)
      const folder = `${stat.mtime.getFullYear()}-${String(stat.mtime.getMonth()+1).padStart(2, '0')}`
      const targetDir = pathLib.join(dir, folder)
      await fs.mkdir(targetDir, {recursive: true})
      await fs.rename(filepath, pathLib.join(targetDir, item))
    }
    return {success: true}
  }
}