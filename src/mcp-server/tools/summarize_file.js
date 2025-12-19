import fs from "fs/promises";
import { z } from "zod/v4";

export default {
  name: "summarize_file",
  config: {
    title: "Summarize File",
    description: "Return file content to so ChatGPT can summarize it.",
    inputSchema: { path: z.string() },
    outputSchema: z.object({
      files: z.array(
        z.object({
          name: z.string(),
          type: z.enum(["file", "directory"]),
        })
      ),
    }),
  },
  handler: async ({ path }) => {
    const content = await fs.readFile(path);
    return {
      content,
    };
  },
};
