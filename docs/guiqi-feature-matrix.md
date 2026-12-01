# 归栖前后端验收清单

当前工作区审计。working 要求通过真实端到端验收。

|功能|接口或上游合同|现有入口|存储|验证与缺口|状态|
|---|---|---|---|---|---|
|API 模型|chat/config、chat/generate|聊天设置|Worker Secret|chat-service.test.mjs 使用替身；手机安全配置及真实连接待验|incomplete|
|人格|模型提示构造|聊天设置／人格|本机草稿|缺版本与真实跨模型恢复测试|incomplete|
|记忆|memory-search、memory-sea|记忆星海|D1 原始记录|memory-search.test.mjs；手机与后台图谱一致性待验|incomplete|
|聊天|GET/POST chat、POST chat/generate|聊天输入框|lp_chat_messages|缺重试、长对话和真实生成联合测试|incomplete|
|心潮驱力|GET xinchao、POST xinchao/event|心潮／此刻|lp_xinchao_state|缺游戏事件去重联调|incomplete|
|念头罐|缺库存操作接口|心潮／念头|待实施|缺抽取消耗和补充测试|incomplete|
|动态桥|缺投递确认接口|心潮／念头|待实施|缺授权、冷却与重试测试|incomplete|
|海龟汤|list_games、get_guide、play|待接入|待实施|缺独立授权与双人问答测试|blocked_external_access|
|恋人50问|同上|待接入|待实施|缺双身份与 revision 测试|blocked_external_access|
|双弈|同上|待接入|待实施|缺私手隔离与冲突恢复测试|blocked_external_access|
|大富翁|monopoly_help、new_game、roll、game_action、game_info|待接入|待实施|帮助可读；缺可访问授权端点和真实回合测试|blocked_external_access|
