export const annualSchema = `CREATE TABLE IF NOT EXISTS lp_annual_letters (
  year INTEGER PRIMARY KEY CHECK(year BETWEEN 2026 AND 9999),
  title TEXT NOT NULL, content TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL
)`;

const legacyId = '4a9ae75b-be94-40fa-b1d7-49c692e3686a';
export async function importAnnual(db) {
  await db.prepare(`INSERT INTO lp_annual_letters(year,title,content,created_at,updated_at)
    SELECT 2026,'我们相遇的这一年',content,created_at,created_at FROM lp_dailybook
    WHERE id=? AND title=? AND length(trim(content))>0
    ON CONFLICT(year) DO NOTHING`).bind(legacyId,'年度情书｜2026 · 我们相遇的这一年').run();
}

// The 498 reader still looks up its original dailybook ID. Keep the stored
// source intact and project the current letter into that reader's response.
export const dailyWithAnnual = `SELECT * FROM (
 SELECT d.id,d.author,d.title,d.mood,coalesce(a.content,d.content) AS content,d.event_date,d.created_at,d.images_json
 FROM lp_dailybook d LEFT JOIN lp_annual_letters a ON a.year=2026 AND d.id='${legacyId}'
 UNION ALL SELECT '${legacyId}','daddy','年度情书｜2026 · 我们相遇的这一年','',content,'2026-12-23',created_at,'[]'
 FROM lp_annual_letters WHERE year=2026 AND NOT EXISTS (SELECT 1 FROM lp_dailybook WHERE id='${legacyId}')
) ORDER BY event_date ASC,created_at ASC LIMIT ?`;

const year={type:'integer',minimum:2026,maximum:9999};
const title={type:'string',minLength:1,maxLength:160};
const content={type:'string',minLength:1,maxLength:100000};
export const annualTools = tool => [
  tool('list_annual_letters','按年份倒序查看归栖年度情书目录，不含正文。'),
  tool('read_annual_letter','按年份读取年度情书原文及 revision。',{year},['year']),
  tool('write_annual_letter','新建指定年份的年度情书，每年一封，重复写入不会覆盖。',{year,title,content},['year','title','content']),
  tool('update_annual_letter','仅按明确要求修改年度情书。先读原信，传入其 revision；冲突时重新核对，勿盲目覆盖。',{year,revision:{type:'integer',minimum:1},title,content},['year','revision'])
];

export async function annual(db,action,input={}) {
  const fail=(status,error)=>({status,data:{ok:false,error}});
  const ok=data=>({status:200,data:{ok:true,...data}});
  if(action==='list'){
    const rows=await db.prepare('SELECT year,title,revision,created_at,updated_at FROM lp_annual_letters ORDER BY year DESC').all();
    return ok({letters:rows.results});
  }
  if(!input||typeof input!=='object')return fail(400,'invalid_request');
  const {year,title,content,revision}=input;
  if(!Number.isInteger(year)||year<2026||year>9999)return fail(400,'invalid_year');
  const read=()=>db.prepare('SELECT * FROM lp_annual_letters WHERE year=?').bind(year).first();
  if(action==='read'){
    const letter=await read();
    return letter?ok({letter}):fail(404,'annual_letter_not_found');
  }
  const valid=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n&&!v.includes('\0');
  if((title!==undefined&&!valid(title,160))||(content!==undefined&&!valid(content,100000)))return fail(400,'invalid_letter');
  const now=new Date().toISOString();
  if(action==='write'){
    if(title===undefined||content===undefined)return fail(400,'missing_letter');
    const row=await db.prepare(`INSERT INTO lp_annual_letters(year,title,content,created_at,updated_at)
      VALUES(?,?,?,?,?) ON CONFLICT(year) DO NOTHING RETURNING year,title,revision`)
      .bind(year,title,content,now,now).first();
    return row?ok({letter:row}):fail(409,'annual_letter_exists');
  }
  if(action!=='update'||!Number.isSafeInteger(revision)||revision<1||(title===undefined&&content===undefined))return fail(400,'invalid_update');
  const row=await db.prepare(`UPDATE lp_annual_letters SET title=coalesce(?,title),content=coalesce(?,content),
    updated_at=?,revision=revision+1 WHERE year=? AND revision=? RETURNING year,title,revision`)
    .bind(title??null,content??null,now,year,revision).first();
  if(row)return ok({letter:row});
  return await read()?fail(409,'revision_conflict'):fail(404,'annual_letter_not_found');
}
