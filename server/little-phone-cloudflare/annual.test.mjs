import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import worker from './worker.js';

class D1Statement {
  constructor(db, sql) { this.db = db; this.sql = sql; this.args = []; }
  bind(...args) { this.args = args; return this; }
  async run() {
    const r = this.db.prepare(this.sql).run(...this.args);
    return { success: true, meta: { changes: Number(r.changes || 0), last_row_id: Number(r.lastInsertRowid || 0) } };
  }
  async first() { return this.db.prepare(this.sql).get(...this.args) || null; }
  async all() { return { success: true, results: this.db.prepare(this.sql).all(...this.args) }; }
}
class D1Mock {
  constructor() { this.db = new DatabaseSync(':memory:'); }
  prepare(sql) { return new D1Statement(this.db, sql); }
}

const env = { DB: new D1Mock(), LINJIAN_TOKEN: 'test-token' };
const base = 'https://little-phone.test';
const auth = { Authorization: 'Bearer test-token', 'Content-Type': 'application/json' };

async function req(path, { method='GET', body, headers=auth }={}) {
  const r = await worker.fetch(new Request(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }), env);
  let data = null;
  if (r.status !== 204) data = await r.json();
  return { status:r.status, data };
}
import { importAnnual } from './annual.mjs';
const path='/api/littlephone/annual-letters';
const long='小猫水杯。\n'.repeat(1500)+'♡';
assert.equal((await req(path,{headers:{}})).status,403);
assert.equal((await req(path,{headers:{},method:'POST',body:{}})).status,403);
env.DB.db.prepare("INSERT INTO lp_dailybook(id,author,title,content,event_date,created_at) VALUES(?,?,?,?,?,?)").run("4a9ae75b-be94-40fa-b1d7-49c692e3686a","daddy","年度情书｜2026 · 我们相遇的这一年",long,"2026-12-23","2026-12-23");
await importAnnual(env.DB);
const call=async(name,args={})=>{
 const response=await req('/mcp',{method:'POST',body:{jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}}});
 return response.data.result.structuredContent;
};
const names=(await req('/mcp',{method:'POST',body:{jsonrpc:'2.0',id:1,method:'tools/list'}})).data.result.tools.map(x=>x.name);
for(const n of ['list_annual_letters','write_annual_letter','read_annual_letter','update_annual_letter'])assert.ok(names.includes(n));
assert.equal((await req(path+'?year=2026')).data.letter.content,long);
assert.equal((await req(path+'?year=2027')).status,404);
assert.equal((await req(path+'?year=2026.0')).status,400);
assert.equal((await call('read_annual_letter',{year:2026})).letter.content,long);
const letter={year:2027,title:'下一年',content:'测试'};
assert.ok((await call('write_annual_letter',letter)).ok);
assert.equal((await req(path,{method:'POST',body:letter})).status,409);
assert.equal((await call('write_annual_letter',{...letter,content:' '})).error,'invalid_letter');
assert.equal((await call('write_annual_letter',{...letter,year:2026,title:'我们相遇的这一年'})).error,'annual_letter_exists');
const list=await call('list_annual_letters');
assert.deepEqual(list.letters.map(l=>l.year),[2027,2026]);
assert.ok(!('content' in list.letters[0]));
const change={year:2026,content:'新版',revision:1};
assert.equal((await call('update_annual_letter',change)).letter.revision,2);
assert.equal((await req(path+'/update',{method:'POST',body:{...change,content:'旧版本覆盖'}})).status,409);
await importAnnual(env.DB);
assert.equal((await req(path+'?year=2026')).data.letter.content,'新版');
assert.equal((await req('/api/littlephone/dailybook')).data.entries[0].content,'新版');
assert.equal(env.DB.db.prepare('SELECT content FROM lp_dailybook').get().content,long);
assert.equal((await req(path+'?year=2027')).data.letter.content,'测试');
console.log('annual passed');
const second={year:2026,title:'另一封',content:'第二篇'};
const {id}=(await call('write_annual_letter',second)).letter;
assert.ok(id>0);
assert.equal((await req(path+'?year=2026&id='+id)).data.letter.content,'第二篇');
assert.equal((await req(path+'?year=2027&id='+id)).status,404);
assert.equal((await call('update_annual_letter',{...second,id,revision:1,content:'新内容'})).letter.revision,2);
assert.equal((await call('update_annual_letter',{...second,id,revision:1})).error,'revision_conflict');
assert.equal((await call('update_annual_letter',{...second,revision:2})).error,'letter_id_required');
assert.equal((await call('read_annual_letter',{year:2026,id:0})).letter.content,'新版');
assert.equal((await call('list_annual_letters')).letters.length,3);
console.log('multi passed')
