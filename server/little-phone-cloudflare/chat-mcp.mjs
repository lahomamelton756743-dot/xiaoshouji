// Exact endpoints and optional tokens are provisioned together in a Worker secret.
export async function chatMcp(env, input = {}, transport = fetch) {
  const servers = JSON.parse(env.CHAT_MCP_SERVERS || '[]');
  if (!input.server) return {servers: servers.map(({name}) => name)};
  const server = servers.find(s => s.name === input.server);
  if (!server || new URL(server.url).protocol !== 'https:') throw Error('未配置可信 HTTPS 服务');
  const headers = {'Content-Type':'application/json', Accept:'application/json, text/event-stream'};
  if (server.token) headers.Authorization = 'Bearer ' + server.token;
  let id = 0;
  async function rpc(method, params, notify = false) {
    const response = await transport(server.url, {method:'POST', headers, redirect:'error',
      signal:AbortSignal.timeout(8000), body:JSON.stringify({jsonrpc:'2.0', ...(notify ? {} : {id:++id}), method, params})});
    if (!response.ok) throw Error('MCP HTTP ' + response.status);
    if (method === 'initialize' && response.headers.has('mcp-session-id')) headers['Mcp-Session-Id'] = response.headers.get('mcp-session-id');
    if (notify) return;
    if (!response.headers.get('content-type')?.includes('application/json')) throw Error('该服务需要 SSE，当前仅支持 JSON 响应');
    const reader = response.body.getReader(), decoder = new TextDecoder();
    let size = 0, body = '';
    for (;;) {
      const {done,value} = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 262144) { await reader.cancel(); throw Error('MCP 响应过大'); }
      body += decoder.decode(value,{stream:true});
    }
    const message = JSON.parse(body + decoder.decode());
    if (message.id !== id || message.error || !message.result) throw Error('MCP 请求失败');
    return message.result;
  }
  const init = await rpc('initialize',{protocolVersion:'2025-03-26', capabilities:{},clientInfo:{name:'Guiqi',version:'1'}});
  headers['MCP-Protocol-Version'] = init.protocolVersion;
  await rpc('notifications/initialized',{},true);
  const list = (await rpc('tools/list',{})).tools.filter(t => server.tools?.includes(t.name));
  if (!input.tool) return {tools:list.map(({name,inputSchema})=>({name,inputSchema}))};
  if (!list.some(t=>t.name===input.tool)) throw Error('工具未获授权');
  const result = await rpc('tools/call',{name:input.tool,arguments:input.args || {}});
  if (result.isError) throw Error('上游工具执行失败');
  return {output:(result.content || []).filter(x=>x.type==='text').map(x=>x.text).join('\n').slice(0,4000)};
}
