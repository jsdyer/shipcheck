export const later=r=>Boolean(r.perfect && r.perfect<r.date)
export const gap=r=>r.date.startsWith('2026')&&r.score===100&&!r.perfect
export function calls(r,port,day=''){
 return r.calls.filter(([p,d])=>(!port||port==='BC'||p===port)&&(!day||d===day))
}
// Accept pasted names with punctuation or missing accents, and words in any order.
const words=text=>text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
export function matches(r,port,search,day=''){
 if((port||day)&&!calls(r,port,day).length)return false
 if(r.ship.toLowerCase().includes(search.toLowerCase()))return true
 const term=words(search), name=words(r.ship)
 return Boolean(term)&&term.split(' ').every(part=>name.includes(part))
}
export function summary(rows,port,day){
 const chosen=rows.filter(r=>matches(r,port,'',day))
 const entries=chosen.reduce((n,r)=>n+calls(r,port,day).length,0)
 const unresolved=chosen.filter(r=>r.score===null).reduce((n,r)=>n+calls(r,port,day).length,0)
 return {entries,unresolved}
}
