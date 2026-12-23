export const later=r=>Boolean(r.perfect && r.perfect<r.date)
export const gap=r=>r.date.startsWith('2026')&&r.score===100&&!r.perfect
export function calls(r,port){return r.calls.filter(c=>!port||port==='BC'||c[0]===port)}
export function matches(r,port,search){return r.ship.toLowerCase().includes(search.toLowerCase())&&(!port||calls(r,port).length>0)}
