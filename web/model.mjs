export const later=r=>Boolean(r.perfect && r.perfect<r.date)
export const gap=r=>r.date.startsWith('2026')&&r.score===100&&!r.perfect
export function calls(r,port,day=''){
 return r.calls.filter(([p,d])=>(!port||port==='BC'||p===port)&&(!day||d===day))
}
export function matches(r,port,search,day=''){
 return r.ship.toLowerCase().includes(search.toLowerCase())&&(!(port||day)||calls(r,port,day).length>0)
}
export function summary(rows,port,day){
 const chosen=rows.filter(r=>matches(r,port,'',day))
 const entries=chosen.reduce((n,r)=>n+calls(r,port,day).length,0)
 const unresolved=chosen.filter(r=>r.score===null).reduce((n,r)=>n+calls(r,port,day).length,0)
 return {entries,unresolved}
}
