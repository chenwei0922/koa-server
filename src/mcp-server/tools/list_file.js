import fs from "fs/promises";
import { z } from "zod/v4";

export default {
  name: "list_file",
  config: {
    title: "List File",
    description: "List file in a directory",
    inputSchema: { path: z.string() },
    outputSchema: z.object({
      files: z.array(
        z.object({
          name: z.string(),
          type: z.enum(["file", "directory"]),
        })
      ),
    })
  },
  handler: async ({ path }) => {
    const files = await fs.readdir(path, { withFileTypes: true });
    return {
      files: files.map((file) => ({
        name: file.name,
        type: file.isDirectory() ? "directory" : "file",
      })),
    };
  },
};
