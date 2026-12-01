(() => {
  const input = document.querySelector('#chatInput');
  const settings = document.querySelector('#chatSettingsLayer .chatSettingsCard');
  if (!input || !settings) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'chatSettingsEntry';
  button.textContent = '连接 MCP';
  settings.append(button);
  const dialog = document.createElement('dialog');
  dialog.style.cssText = 'width:min(88vw,420px);max-height:75vh;overflow:auto;border:0;border-radius:20px;padding:20px';
  document.body.append(dialog);
  function action(label, fn) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'softBtn'; b.textContent = label;
    b.onclick = async () => {
      b.disabled = true;
      try { await fn(); } catch { status.textContent = '请求失败，请检查连接和工具权限。'; }
      finally { b.disabled = false; }
    };
    dialog.append(b);
  }
  const status = document.createElement('p');
  const request = async data => {
    const r = await window.GuiqiBackendRequest('POST','/api/littlephone/chat/mcp',data);
    if (!r?.ok) throw Error('mcp_failed');
    return r;
  };
  async function open() {
    if (dialog.open) return;
    dialog.replaceChildren(status); status.textContent = '正在读取 MCP 服务…';
    action('关闭',()=>dialog.close()); dialog.showModal();
    try {
      const {servers} = await request({});
      status.textContent = servers.length ? '选择服务以连接并读取工具' : '尚无服务。请在 Worker 的 CHAT_MCP_SERVERS 中配置授权地址及工具。';
      for (const server of servers) action('@'+server, async () => {
        const {tools} = await request({server});
        dialog.replaceChildren(status); action('关闭',()=>dialog.close());
        status.textContent = tools.length ? '选择要使用的工具' : '已连接，当前没有获准使用的工具。';
        for (const {name,inputSchema} of tools) action(name, async () => {
          const raw = prompt('填写 '+name+' 的 JSON 参数\n'+JSON.stringify(inputSchema), '{}');
          if (raw === null || !confirm('调用 @'+server+' 的 '+name+'？\n'+raw)) return;
          const {output} = await request({server,tool:name,args:JSON.parse(raw)});
          const citation = '@'+server+' / '+name+'\n'+(output || '工具已返回空文本');
          status.textContent = citation;
          action('引用到聊天',()=>{input.value=input.value.replace(/@$/,'')+'\n'+citation;dialog.close();document.querySelector('#chatSettingsLayer').hidden=true;input.focus();});
        });
      });
    } catch { status.textContent = '无法读取 MCP 服务，请检查归栖后端连接。'; }
  }
  button.onclick = open;
  input.addEventListener('input',()=>{if(input.value.endsWith('@'))open();});
  const back = window.GuiqiChatApiBack;
  window.GuiqiChatApiBack = () => {if(dialog.open){dialog.close();return true;}return back?.();};
})();
