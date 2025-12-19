// import { chat } from "./chat/OpenRouterChat.js";
import { chat } from "./chat/OllamaChat.js";

import { Indexing, retrieval } from "./utils/ragUtils.js"

export const aiChat = async (question, onData, onEnd, onError) => {
  //建立索引库
  await Indexing()
  // return
  const doc = await retrieval(question) //检索出来的上下文

  const prompt = `参考以下文档内容，回答用户的问题。如果你不知道答案，就说不知道，不要编造信息。

  文档内容:
  ------
  ${doc}
  ------

  用户问题:
  ${question}`;

  //调用大模型接口
  chat({
    content: prompt, 
    onData,
    onEnd,
    onError
  })
}

aiChat('陈微的年龄是多少', (res) => {
  console.log(res)
}, (res) => {
  console.log('onEnd')
}, (err) => { 
  console.log('onError', err)
})