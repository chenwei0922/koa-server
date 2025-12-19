import { ChatPromptTemplate } from "@langchain/core/prompts";
import { chatModel } from "../models/OpenAI";
// import { chatModel } from "../models/OpenAI";

// 创建提示模板
const promptTemplate = ChatPromptTemplate.fromMessages([
  ["system", "你是一个{role}，请用{style}风格回答"],
  ["human", "{question}"]
]);

export const usePromptTemplate = async() => {
  const formattedPrompt = await promptTemplate.format({
    role: '技术专家',
    style: '专业、简洁、有逻辑',
    question: '什么是机器学习'
  })
  // https://api.openai.com/v1/completions
  const response = await chatModel.invoke(formattedPrompt)
  console.log(response.content)
}

//或者直接调用
export const invokeTemplate = async () => {
  const chain = promptTemplate.pipe(chatModel);
  const result = await chain.invoke({
    role: "历史学家",
    style: "学术严谨",
    question: "请讲述罗马帝国的兴衰"
  });
  
  console.log(result.content);
}