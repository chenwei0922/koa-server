
import {
  McpServer,
  ResourceTemplate,
} from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {StdioServerTransport} from "@modelcontextprotocol/sdk/server/stdio.js";

// zod的作用: 定义和验证工具的参数结构。它是一个ts优先的模式声明和验证库
import * as z from "zod/v4";
import tools from "./tools/index.js";

// Create an MCP server
export const server = new McpServer({
  name: "clover-server",
  version: "1.0.0",
});

// Register tools with the server
tools.map(tool=> {
  server.registerTool(tool.name, tool.config, tool.handler)
})

// Add a dynamic greeting resource
server.registerResource(
  "greeting",
  new ResourceTemplate("greeting://{name}", { list: undefined }),
  {
    title: "Greeting Resource", // Display name for UI
    description: "Dynamic greeting generator",
  },
  async (uri, { name }) => ({
    contents: [
      {
        uri: uri.href,
        text: `Hello, ${name}!`,
      },
    ],
  })
);

export async function main() {
  // Create a new transport for each request to prevent request ID collisions
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  })
  // const transport = new StdioServerTransport()
  await server.connect(transport).then(() => {
    console.log("Server is running");
  }).catch((err) => {
    console.error(err);
    process.exit(1);
  })
  return transport
}
// main()


import Koa from 'koa';
import bodyParser from 'koa-bodyparser';
import cors from '@koa/cors';
import Router from '@koa/router';

// Set up Koa and HTTP transport
const app = new Koa();
const router = new Router();

// Error handler
app.use(async (ctx, next) => {
  try {
    await next();
  } catch (err) {
    ctx.status = err.status || 500;
    ctx.body = { message: err.message || 'Server Error' };
  }
});
app.use(cors());
app.use(bodyParser());

router.post('/mcp', async (ctx) => {
  // Create a new transport for each request to prevent request ID collisions
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  // const transport = await main()

  // 使用 Node.js 原生请求和响应对象
  const nodeReq = ctx.req; // 原生 IncomingMessage
  const nodeRes = ctx.res; // 原生 ServerResponse

  nodeReq.on("close", () => {
    transport.close();
  });

  await server.connect(transport);
  
  // 传递原生对象
  await transport.handleRequest(nodeReq, nodeRes, ctx.request.body);
  // 确保 Koa 不自动处理响应
  ctx.respond = false;
})

app.use(router.routes());
app.use(router.allowedMethods());

const port = parseInt(process.env.PORT || '3000');
app.listen(port, () => {
  console.log(`Demo MCP Server running on http://localhost:${port}/mcp`);
}).on('error', error => {
  console.error('Server error:', error);
  process.exit(1);
});



// express 方式
/*
import express from "express";
const app1 = express();
app1.use(express.json());

app1.post('/mcp', async (req, res) => {
    // Create a new transport for each request to prevent request ID collisions
    const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: true
    });

    res.on('close', () => {
        transport.close();
    });

    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
});

const port = parseInt(process.env.PORT || '3000');
app1.listen(port, () => {
    console.log(`Demo MCP Server running on http://localhost:${port}/mcp`);
}).on('error', error => {
    console.error('Server error:', error);
    process.exit(1);
});
*/

