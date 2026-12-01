import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {loadChatContext,fitRecent} from './chat-context.mjs';
import {buildChatPrompt} from './chat-service.mjs';

test('保留100条、跨窗口回查、排除位置、重组后没有重复当前消息',async()=>{
  const sql=new DatabaseSync(':memory:');
  sql.exec('CREATE TABLE lp_chat_messages(id TEXT PRIMARY KEY,author TEXT,content TEXT,created_at TEXT)');
  const insert=sql.prepare('INSERT INTO lp_chat_messages VALUES(?,?,?,?)');
  for(let i=0;i<160;i++)insert.run(String(i),'user',i===1?'蓝莓蛋糕':i===2?'[位置] 蓝莓蛋糕':'对话'+i,String(i).padStart(3,'0'));
  const db={prepare:q=>({bind:(...args)=>({all:async()=>({results:sql.prepare(q).all(...args)})})})};
  const {kept,background}=await loadChatContext(db,'蓝莓蛋糕','159');
  assert.equal(kept.length,99);
  assert.ok(background.some(x=>x.records.some(r=>r.id==='1')));
  assert.ok(!JSON.stringify(background).includes('[位置]'));
  const prompt=buildChatPrompt({messages:[...kept,{author:'user',content:'蓝莓蛋糕'}],background});
  assert.equal(prompt.length,102);
  assert.equal(prompt.at(-1).content,'蓝莓蛋糕');
});
test('长消息按字符预算保留连续的最近原话',()=>{
  assert.equal(fitRecent([{content:'短句'},{content:'长'.repeat(6000)}],'现在',100).length,1);
});
