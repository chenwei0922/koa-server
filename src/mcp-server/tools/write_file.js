import fs from 'fs/promises'
import { z } from 'zod/v4'

export default {
  name: 'write_file',
  config: {
    title: 'Write File',
    description: 'Write text content to a file',
    inputSchema: { path: z.string(), content: z.string() },
    outputSchema: { content: z.string() },
  },
  handler: async ({ path, content }) => {
    await fs.writeFile(path, content, 'utf-8')
    return { content }
  }
}
