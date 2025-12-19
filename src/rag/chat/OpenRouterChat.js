import OpenAI from "openai";

const client = new OpenAI({
  apiKey: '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',
  baseURL: "https://openrouter.ai/api/v1",
});

export const chat = async ({ content, onData, onEnd, onError }) => {
  try {
    const stream = await client.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "user",
          content: content,
        },
      ],
      stream: true,
    });
    let resp = "";
    for await (const chunk of stream) {
      const data = chunk.choices[0].delta.content || "";
      resp += data;
      onData(data);
    }
    onEnd(resp);
  } catch (error) {
    onError(error);
  }
};

/**
 * OpenRouterChat无法应用403，因为OpenRouterChat unsupported_country_region_territory
 */