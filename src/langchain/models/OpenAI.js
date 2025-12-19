import { ChatOpenAI } from '@langchain/openai'
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

//初始化聊天模型
export const chatModel = new ChatOpenAI({
    openAIApiKey: '', // 'sk-xxxxxx',
    temperature: 0.7, // 控制生成文本的随机性，值越高生成的文本越随机
    modelName: 'gpt-3.5-turbo', 
    // streaming: true,
    maxTokens: 1000, // 生成文本的最大长度
    // topP: 1,
    // frequencyPenalty: 0,
    // presencePenalty: 0,
    // stop: ['\n\n'], // maxTokens: 1024,
})

//基本聊天
export const basicChat = async (prompt) => {
  const messages = [
    new SystemMessage('你是一个有用的助手'),
    new HumanMessage('请解释一下人工智能'),
  ]
  const response = await chatModel.invoke(messages)
  console.log(response.content)
}


