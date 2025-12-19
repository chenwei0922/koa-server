import fs from 'fs/promises'
import { z } from 'zod/v4'

export default {
  name: 'delete_file',
  config: {
    title: 'Delete a File',
    description: 'Delete a file from the filesystem',
    inputSchema: { path: z.string() },
    outputSchema: { success: z.boolean() }
  },
  handler: async ({ path }) => {
    await fs.unlink(path)
    return { success: true }
  }
}