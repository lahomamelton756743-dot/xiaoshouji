# 归栖：心潮、聊天与记忆星海统一后端

## 已接通的链路

- 心潮继续使用 `lp_xinchao_state`，由真实聊天、日记、纸条等事件驱动。
- 日记、纸条、普通信、未来信、聊天、日常册、重要日期继续保存在原 D1 表中，不迁移、不删除历史数据。
- `GET /api/littlephone/memory-search` 跨来源检索真实记录。
- `GET /api/littlephone/memory-sea` 返回稳定星点与可解释连线；每颗星都保留来源和原始 ID。
- `POST /api/littlephone/chat/generate` 保存用户消息，检索相关记忆，读取心潮，调用 OpenAI-compatible 模型，再保存 Daddy 回复。
- MCP 保留 `search_little_phone_memories`，可直接查询日记、纸条、信件、聊天等真实记录。

## 模型配置

API Key 不进入 APK、本地存储或 D1。请在 Cloudflare Worker 中配置：

```bash
npx wrangler secret put LLM_API_KEY
```

并设置普通变量：

```toml
[vars]
LLM_MODEL = "gpt-5-mini"
LLM_BASE_URL = "https://api.openai.com/v1"
LLM_PROVIDER = "openai-compatible"
```

可选 `LLM_PERSONA` 用于补充顾知归的人格提示。长文本或敏感内容应使用 Secret。

## 安全与失败行为

- 手机只携带原有归栖访问 Token，不持有模型 API Key。
- 模型请求失败时，用户消息仍已保存，前端会提示检查 API 配置。
- 记忆检索和星海图谱均为只读；排序、过滤和连线不会修改原始记录。
- 星海连线目前只表达可解释的共有标题词，不把算法推断冒充共同经历。
