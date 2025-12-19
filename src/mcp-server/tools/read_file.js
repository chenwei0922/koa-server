import fs from 'fs/promises'
import { z } from 'zod/v4'

export default {
  name: 'read_file',
  config: {
    title: 'Read File',
    description: 'Read a file from the server',
    inputSchema: { path: z.string() },
    outputSchema: { content: z.string() },
  },
  handler: async ({ path }) => {
    const fileContent = await fs.readFile(path, 'utf-8')
    return { content: fileContent }
  }
}