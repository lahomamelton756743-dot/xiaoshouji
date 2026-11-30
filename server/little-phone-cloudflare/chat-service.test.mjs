import test from "node:test";
import assert from "node:assert/strict";
import { buildChatPrompt, chatApiConfig, requestChatCompletion } from "./chat-service.mjs";

test("chat is disabled unless both secret and model exist", () => {
  assert.equal(chatApiConfig({ LLM_API_KEY: "x" }).enabled, false);
  assert.equal(chatApiConfig({ LLM_API_KEY: "x", LLM_MODEL: "gpt-test" }).enabled, true);
});

test("prompt carries only supplied real memory and recent conversation", () => {
  const prompt = buildChatPrompt({ messages: [{author:"user",content:"海边"}], memories:[{source:"diaries",date:"2026-01-02",snippet:"一起看海"}] });
  assert.match(prompt[0].content, /一起看海/);
  assert.deepEqual(prompt.at(-1), {role:"user",content:"海边"});
});

test("OpenAI-compatible completion is parsed", async () => {
  const result = await requestChatCompletion({LLM_API_KEY:"secret",LLM_MODEL:"model"}, [{role:"user",content:"hi"}], async (url, init) => {
    assert.equal(url, "https://api.openai.com/v1/chat/completions");
    assert.match(init.headers.Authorization, /^Bearer /);
    return new Response(JSON.stringify({choices:[{message:{content:"回来啦。"}}],usage:{total_tokens:9}}), {status:200,headers:{"content-type":"application/json"}});
  });
  assert.equal(result.content, "回来啦。");
  assert.equal(result.usage.total_tokens, 9);
});
