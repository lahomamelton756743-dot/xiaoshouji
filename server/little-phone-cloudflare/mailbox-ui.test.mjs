import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const s = readFileSync(new URL('../../android/app/src/main/assets/littlephone/index.html',import.meta.url),'utf8');
const state = {mail:[{id:'a'},{id:'r',reply_to:'a'},{id:'b'}],conn:{connected:true}};
let chip;
const calls = [];
const noop = ()=>{};
const context = {
  state, $:()=>chip, isUserAuthor:()=>false, actorName:String, esc:String,
  openDetail:()=>{chip={classList:{add:noop}}}, formalLetterHtml:noop, bubbleHtml:noop,
  renderMail:noop, renderCapsules:noop, renderMailApp:noop, toast:noop,
  nativeRequest:async (m,p,{id})=>{calls.push(id);return {ok:true}}
};
const helpers = ['seenState','rootMailItems','mailThread'].map(name =>
  s.split('\n').find(l=>l.startsWith('function '+name+'('))).join('\n');
const detail = s.slice(s.indexOf('async function openMailDetail('),s.indexOf('function renderMail()'));
const open = runInNewContext(helpers+'\n'+detail+';openMailDetail',context);
await open('a');
assert.deepEqual(calls,['a','r']);
await open('a');
assert.equal(calls.length,2);
state.mail[0].user_seen=false;
const pending=open('a');
state.conn.connected=false;
await open('b');
await pending;
assert.equal(chip.textContent,undefined);
assert.equal(state.mail[2].user_seen,undefined);
console.log('PASS Android mail thread, repeat, stale response');
