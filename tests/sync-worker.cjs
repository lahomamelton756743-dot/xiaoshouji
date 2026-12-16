const fs=require('fs'),assert=require('assert'),{DatabaseSync}=require('node:sqlite');
const sql=new DatabaseSync(':memory:');
const DB={prepare(q){let args=[];return {bind(...a){args=a;return this},all(){return {meta:{size_after:1024},results:sql.prepare(q).all(...args)}},run(){return sql.prepare(q).run(...args)},first(){return sql.prepare(q).get(...args)}}},batch(stmts){return Promise.resolve(stmts.map(x=>x.run()))}};
const src=fs.readFileSync(process.argv[2]||"server/little-phone-cloudflare/worker.js",'utf8').replace(/^import .*$/gm,'').replace('export default {','const worker = {');
(async()=>{
const {ensureSchema,bootstrapApi,diaryPage,storageInfo}=new Function(src+';return {ensureSchema,bootstrapApi,diaryPage,storageInfo}')();
const env={DB};await ensureSchema(env);
for(let i=0;i<132;i++)sql.prepare("INSERT INTO lp_diaries VALUES(?, 'daddy', 'title', 'test', '2026-12-15','a','b')").run(String(i));
sql.exec("INSERT INTO lp_diary_annotations VALUES('a','131','user','test','timestamp')");
for(let i=0;i<520;i++)sql.prepare("INSERT INTO lp_chat_messages(id,author,content,created_at) VALUES(?,'user','text',?)").run(String(i),String(i).padStart(5,'0'));
const info=await (await storageInfo(env)).json();assert.equal(info.size_bytes,1024);
const page=await (await diaryPage(env,new URL('https://mock.invalid/?id=131'))).json();assert.equal(page.diaries[0].id,'131');
assert.equal((await diaryPage(env,new URL('https://mock.invalid/'))).status,400);
const get=async q=>(await bootstrapApi(env,new URL('https://mock.invalid/'+q))).json();
const d=await get('?sync=2');assert.equal(d.diary_index.items.length,132);assert.equal(d.diary_index.annotations.length,1);assert(!d.diaries);assert.equal(d.chats.length,500);assert.equal(d.chats.at(-1).id,'519');
assert.equal((await get('')).diaries.length,120);
console.log('SQLite sync tests passed');
})();
