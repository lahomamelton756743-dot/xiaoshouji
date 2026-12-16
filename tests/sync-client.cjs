const fs=require('fs'),assert=require('assert'),src=fs.readFileSync(process.argv[2]||"android/app/src/main/assets/littlephone/index.html",'utf8').split('<script>')[1].split('</script>')[0];
new Function(src);
function section(a,b){let i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i,a);return src.slice(i,j)}
const window=new EventTarget(), document=new EventTarget(),location={href:'https://mock.invalid/'};
class Storage {setItem(){}getItem(){return null}}
const localStorage=new Storage(),el={classList:{add(){},remove(){}}};
document.querySelector=()=>el;
const setInterval=()=>{},setTimeout=(f,n)=>global.setTimeout(f,n>1000?99999:n)[n>1000?'unref':'ref']();
const renderAll=()=>{},mergeStatuses=()=>{},mergeRemoteProfiles=()=>{},mergeCalls=x=>x,renderHome=()=>{},renderUs=()=>{},renderEvents=()=>{};
const code=section('const $=s=>','function mockNative')+section('const CACHE_KEY=', 'function renderAll()')+section('async function syncRemote','function renderRemoteEmpty')+section('const CHAT_CACHE_KEY=', 'function mergeChatMessages')+section('function renderSettingsDetail(', 'function openProfile(');
eval(code+';window.test={state,syncState,snapshot,loadRemote,flushPendingWrites,queuePendingWrite,renderSettingsDetail,saveCache,syncTick}');
(async()=>{
 const {state:s,syncState:t,loadRemote,flushPendingWrites,queuePendingWrite,renderSettingsDetail,saveCache,syncTick}=window.test;
 let calls=[],bad=false,legacy=true,partial=false,cache='',local={};
 const data={ok:true,papers:[],chats:[],diaries:[{id:'d',date:'2026-12-16',title:'old'}]};
 const check=(v,n)=>{if(!v)throw Error(n)};
 window.LittlePhoneNative={request(id,m,path){
 calls.push(path);let obj=data;
 if(!legacy)obj={ok:true,chats:[],papers:[],diary_index:{items:Array.from({length:43},(_,i)=>({id:String(i),updated_at:'2026-10-01'})),annotations:[{diary_id:'3',content:'note'}]}};
 if(path.includes('diary-page'))obj={diaries:partial?[]:new URL(path,location.href).searchParams.getAll('id').map(id=>({id,updated_at:'2026-10-01',title:'entry'+id}))};
 setTimeout(()=>window.__littlePhoneResolve(id,bad?503:200,JSON.stringify(obj)),10)
 },setLocalCache(x){cache=x;return true},setLocalData(k,x){local[k]=x;return true}};
 s.conn.connected=true;
 await loadRemote();check(s.diaries.length===1&&!s.remoteError,'legacy');
 legacy=false;calls=[];await Promise.all([loadRemote(true),loadRemote(true)]);
 check(s.diaries.length===43&&s.diaries[3].annotations.length===1&&calls.length===4,'pages '+calls);
 calls=[];await loadRemote();check(calls.length===1,'delta');
 s.diaries[0].updated_at='old';partial=true;await loadRemote();check(s.remoteError&&s.diaries.length===43,'partial');
 partial=false;bad=true;queuePendingWrite('/write',{client_id:'a'},'paper',{id:'a'});
 await loadRemote();check(s.pendingWrites.length===1&&s.remoteError,'offline');
 calls=[];syncTick();check(!calls.length,'throttle');
 bad=false;window.dispatchEvent(new Event('online'));await t.active;
 check(!s.remoteError&&calls.filter(x=>x==='/write').length===1&&!s.pendingWrites.length,'recovery '+calls);
 queuePendingWrite('/write2',{},'paper',{id:'b'});await Promise.all([flushPendingWrites(),flushPendingWrites()]);
 check(calls.filter(x=>x==='/write2').length===1,'duplicates');
 cache='';Storage.prototype.setItem=()=>{throw Error('quota')};saveCache();check(cache.length>0,'native backup');
 renderSettingsDetail('connection');return document.querySelector('#syncInfo').textContent;
 })().then(console.log)