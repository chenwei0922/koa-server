import { DocumentLoader } from "./documentLoader.js"
import { fileExist, saveFile, indexPath, textPath, pdfPath, readFile } from "./path.js"

const INDEX_FILE = indexPath

export const split = (text) => {
  return text.split('\n')
}

//文本向量化，将文本转化为向量
export const embeddings = async (text) => {
  const resp = await fetch('http://localhost:11434/api/embeddings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'nomic-embed-text',
      prompt: text
    })
  })
  const result = await resp.json()
  return result.embedding
}

//建立索引
export const Indexing = async () => {
  if(await fileExist(INDEX_FILE)) {
    return
  }
  // 1. 分割
  //读取文本文件，并分割
  const p = await DocumentLoader.loadTextFile(textPath)
  // console.log(p)
  // return
  const chunks = await split(p)
  // 2. 嵌入
  const vectors = await Promise.all(chunks.map(embeddings))
  const result = chunks.map((text, index) => {
    return {
      text,
      vector: vectors[index]
    }
  })
  // 3. 存储
  await saveFile(INDEX_FILE, JSON.stringify(result, null, 2))
}

//余弦相似度
export const consineSimilarity = (vector1, vector2) => {
  const dotProduct = vector1.reduce((sum, value, index) => sum + value * vector2[index], 0)
  const magnitude1 = Math.sqrt(vector1.reduce((sum, value) => sum + value * value, 0))
  const magnitude2 = Math.sqrt(vector2.reduce((sum, value) => sum + value * value, 0))
  if (magnitude1 === 0 || magnitude2 === 0) {
    return 0
  }
  return dotProduct / (magnitude1 * magnitude2)
}

//检索
export const retrieval = async (prompt) => {
  //用户问题向量化
  const promptVector = await embeddings(prompt)
  //加载索引
  const content = await readFile(INDEX_FILE, 'utf-8')
  const indexing = JSON.parse(content)
  // console.log(indexing)
  // return
  //计算相似度
  const matches = indexing.map((item) => {
    const similarity = consineSimilarity(promptVector, item.vector)
    return {
      text: item.text,
      similarity: similarity
    }
  }).sort((a, b) => b.similarity - a.similarity)
  .slice(0, 10)
  // console.log(matches)
  return matches.map((item) => item.text).join(`\n\n`)
}

/**
 * LLM, 是一种基于深度学习的自然语言处理技术。本质上是一个函数，传递一段文本，返回一段文本。(存在功能性缺陷和知识性缺陷)
 *  -> RAG, 本质上是LLM的外挂程序，是对LLM能力的补充。（可弥补知识性缺陷）
 *  -> MCP，（可弥补功能性缺陷）
 *  -> Function Calling。（可弥补功能性缺陷）
 * 
 * 
 * RAG
 * 1. 索引Indexing  -> 基于知识图谱的索引
 *  1.1 分割Split，将一段长文本分割成多个短文本(字符分割->固定字符数、递归分割->分隔符优先级、token分割->按LLM token数,...)
 *  1.2 嵌入Embedding, 将一段文本变成一个多维向量(一般768维度)的数学表达，为后续检索提供便利。方便比较相似度
 *      nomic-embed-text(openai付费的，开源免费的，没有在线接口，需要本地部署模型)模型完成对语句的嵌入。
 *      ollama 安装此来部署本地模型。
 *      ollama list 查看本地模型
 *      ollama pull <model_name> 安装模型
 *      ollama serve <model_name> 启动模型
 *  1.3 存储Store，将分割后的文本和嵌入向量存储起来，方便后续检索。
 * 2. 检索Retrieval  -> 基于知识图谱的检索。1.查询预处理。2.多路检索，3.结果融合
 *    使用向量检索，找到与查询最相似的文本。(比如余弦相似度)
 *    余弦相似度，cos(d) = (A·B)/(||A|| * ||B||)，可见余弦相似度仅与方向有关，和向量长度无关。
 *    取值范围是[-1,1]，-1表示完全相反，1表示完全相同，0表示无关。
 * 3. 生成Generation  -> 基于知识图谱的生成
 *    既是把检索结果和用户问题一起输入到LLM中，生成回答。
 *    生成方法很多，最常用的就是prompting，将检索结果和用户问题拼接起来，输入到LLM中。
 * 
 * 
 
 * 
 * MCP, Model Context Protocol https://modelcontextprotocol.io/docs/getting-started/intro
 * MCP（模型上下文协议）是一种开源标准，用于将人工智能应用程序连接到外部系统。
 * 
 * MCP解决了什么问题？(打破封闭生态、实现工具与模型的解耦)
 * 核心组件有哪些? (MCP Agent、MCP Client、MCP Server、Transport)
 * MCP Agent, 是一个可以执行MCP请求的实体。它可以是任何东西，比如一个聊天机器人、一个web应用、一个桌面应用、一个命令行工具、一个脚本、一个API、一个服务、一个模型、一个数据库、一个文件等。
 * MCP Client, 是一个可以发送MCP请求的实体。它可以是任何东西，比如一个聊天机器人、一个web应用、一个桌面应用、一个命令行工具、一个脚本、一个API、一个服务、一个模型、一个数据库、一个文件等。
 * MCP Server, 是一个可以接收MCP请求的实体。它可以是任何东西，比如一个聊天机器人、一个web应用、一个桌面应用、一个命令行工具、一个脚本、一个API、一个服务、一个模型、一个数据库、一个文件等。
 * Transport, 是一个可以传输MCP请求和响应的实体。它可以是任何东西，比如一个聊天机器人、一个web应用、一个桌面应用、一个命令行工具、一个脚本、一个API、一个服务、一个模型、一个数据库、一个文件等。
 * MCP Agent 可以是 MCP Client 和 MCP Server，反之亦然。
 * MCP Client 可以是 MCP Agent 和 MCP Server，反之亦然。
 * MCP Server 可以是 MCP Agent 和 MCP Client，反之亦然。
 * Transport 可以是 MCP Agent 和 MCP Client，反之亦然。
 * 基本工作流程是: client 发现并调用 Server 提供的工具
 * 
 * Server(服务器)：提供工具的一方，例如一个提供数据库查询、天气查询的程序。
 * Client(客户端)：调用工具的一方，通常是ai云应用，例如Claude Desktop、Cursor IDE或你自己构建的ai应用。
 * Tool(工具)：Server暴露给client的可调用功能，例如数据库查询、天气查询等。
 * Resources(资源)：Server提供的可读数据，例如文档、配置文件等。
 * Prompts(提示词)：Server预定义的提示词模版，client可直接调用。Client调用Tool时提供的参数，例如查询语句、API Key等。
 * Transport(传输)：Server和Client之间的通信方式，例如STDIO(标准输入输出) 或 SSE(服务器发送事件)
 * 
 * MCP 能实现什么？ 
 * 1.聊天机器人可以连接组织内多个数据库，使用户能够通过聊天分析数据
 * 2.claude code可以基于figma设计文件生成整个网页应用
 * 3.客服可以访问goolge日历，作为更个性化的ai助手
 * 
 * MCP 为什么重要?
 * 1.对于开发者，MCP使您能够构建更强大、更灵活的ai应用程序，而无需从头开始编写所有代码，降低了开发时间和复杂度。
 * 2.对于ai应用或代理，MCP提供访问数据源、工具和应用生态系统，提升能力并改善终端用户体验。
 * 
 * 
 * 
 * 
 * 
 * * LangChain，是一个用于构建基于LLM的应用程序的开源框架。提供了一系列分割算法。主要解决两个问题
 * 1. 上下文限制: LLM有固定上下文限制，不能处理过长的文本。
 * 2. 缺乏最新知识和特定领域知识：LLM的训练数据是静态的，不知道训练截止日期之后的事情，也无法访问您的私有数据.
 * 3. LangChain通过将LLM与外部数据源（如数据库、API、文件等）连接起来，可以解决上述问题。
 * 
 * 
 */