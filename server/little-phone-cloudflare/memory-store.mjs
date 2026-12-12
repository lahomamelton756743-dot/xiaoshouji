// SQL identifiers come only from this registry, never from request parameters.
const tables = Object.freeze({
  diaries:'lp_diaries', memories:'lp_memories', papers:'lp_papers', mail:'lp_mail',
  capsules:'lp_capsules', chat:'lp_chat_messages', dailybook:'lp_dailybook',
  dates:'lp_dates', annotations:'lp_diary_annotations',
});
export const memorySources = Object.freeze(Object.keys(tables));

function select(source) {
  const filter = source === 'annotations'
    ? 'EXISTS (SELECT 1 FROM lp_diaries d WHERE d.id=lp_diary_annotations.diary_id)'
    : '1=1';
  return 'SELECT * FROM ' + tables[source] + ' WHERE ' + filter;
}

export function memoryStore(db, readers) {
  const normalize = (source, row) => readers[source] ? readers[source](row) : row;
  async function collection(source) {
    const rows = [];
    let cursor = null;
    while (true) {
      const stmt = db.prepare(select(source) + (cursor === null ? '' : ' AND id > ?') + ' ORDER BY id LIMIT 250');
      const page = (await (cursor === null ? stmt : stmt.bind(cursor)).all()).results || [];
      for (const row of page) rows.push(normalize(source,row));
      if (page.length < 250) return rows;
      cursor = page.at(-1).id;
    }
  }
  return {
    async collections(sources) {
      const requested = Array.isArray(sources) && sources.length
        ? memorySources.filter(s => sources.includes(s)) : memorySources;
      return Object.fromEntries(await Promise.all(requested.map(async s => [s,await collection(s)])));
    },
    async item(source,id) {
      if (!Object.hasOwn(tables,source) || !id) return {ok:false,error:'invalid_source_or_id'};
      const row = await db.prepare(select(source)+' AND id=?').bind(id).first();
      return row ? {ok:true,source,id,item:normalize(source,row)} : {ok:false,error:'not_found'};
    }
  };
}
