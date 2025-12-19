export const chat = async ({ content, onData, onEnd, onError }) => {
  try {
    const response = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openchat",
        messages: [
          {
            role: "user",
            content: content,
          },
        ],
        stream: true,
      }),
    });
    // console.log(response);
    const stream = response.body;

    let resp = "";
    const reader = stream.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = new TextDecoder().decode(value);
      const chunkData = JSON.parse(chunk)
      resp += chunkData.message.content;
      onData(chunkData.message.content);
    }
    onEnd(resp);
  } catch (error) {
    onError(error);
  }
};

