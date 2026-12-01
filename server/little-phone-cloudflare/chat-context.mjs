const visible = "content NOT LIKE '[附件:%' AND content NOT LIKE '[位置]%'";
const columns = 'id,author,content,created_at';

export function fitRecent(rows, current, budget = 16000) {
  const kept = [];
  let remaining = budget - current.length - 8;
  for (const row of rows.slice(0,99)) {
    remaining -= row.content.length + 8;
    if (remaining < 0) break;
    kept.push(row);
  }
  return kept.reverse();
}

// Extractive digests retain attribution and original wording, including decisions and open questions.
export function digest(rows) {
  return rows.map(row => {
    const parts = row.content.split(/(?<=[。！？!?\n])/u).filter(s=>s.trim());
    const important = parts.find(s=>/方案|决定|约定|下次|记得|待办|[？?]/u.test(s));
    return {id:row.id, author:row.author, text:(important || parts[0] || '').slice(0,180)};
  });
}

export async function loadChatContext(db, current, id, budget) {
  const recent = await db.prepare('SELECT '+columns+' FROM lp_chat_messages WHERE '+visible+' AND id<>? ORDER BY created_at DESC,id DESC LIMIT 100').bind(id || '').all();
  const kept = fitRecent(recent.results,current,budget);
  const boundary = kept[0];
  const background = [];
  if (boundary && kept.length < recent.results.length) {
    const before = '(created_at,id)<(?,?) AND '+visible+' AND id<>?';
    const args = [boundary.created_at,boundary.id,id || ''];
    const older = await db.prepare('SELECT '+columns+' FROM lp_chat_messages WHERE '+before+' ORDER BY created_at DESC,id DESC LIMIT 24').bind(...args).all();
    const rows = older.results.reverse();
    for(let i=0;i<rows.length;i+=8) background.push({kind:'较早聊天摘记',records:digest(rows.slice(i,i+8))});
    const terms = [...new Intl.Segmenter('zh',{granularity:'word'}).segment(current)]
      .filter(s=>s.isWordLike && s.segment.length>=2 && !['我们','以前','之前','记得','那个','什么','怎么','上次'].includes(s.segment))
      .map(s=>s.segment).sort((a,b)=>b.length-a.length);
    const keys = [...new Set(terms)].slice(0,4);
    if(keys.length){
      const matches = await db.prepare('SELECT '+columns+' FROM lp_chat_messages WHERE '+before+' AND ('+keys.map(()=> 'instr(lower(content),lower(?))>0').join(' OR ')+') ORDER BY created_at DESC,id DESC LIMIT 4').bind(...args,...keys).all();
      background.push({kind:'按本轮关键词回查的原话',records:matches.results.map(r=>({id:r.id,author:r.author,text:r.content.slice(0,600)}))});
    }
  }
  return {kept,background};
}
