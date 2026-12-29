import test from 'node:test'
import assert from 'node:assert/strict'
import * as m from '../web/model.mjs'

test('compare distinct inspection dates',()=>{
 assert.equal(m.later({date:'2026-02-04',perfect:'2026-02-04'}),false)
 assert.equal(m.later({date:'2026-02-05',perfect:'2026-02-04'}),true)
 assert.equal(m.gap({date:'2025-12-21',score:100,perfect:''}),false)
})
test('new ships can be matched by port and fragment',()=>{
 const row={ship:'Example',calls:[['VIC','2027-04-22']]}
 assert.equal(m.matches(row,'VIC','xam'),true)
 assert.equal(m.matches(row,'VAN','Example'),false)
})

test('date and port include unlinked entries without borrowing a score',()=>{
 const records=[{ship:'A',score:99,calls:[['VAN','2027-07-06'],['VIC','2027-07-05']]},{ship:'B',score:null,calls:[['VAN','2027-07-06']]}]
 assert.deepEqual(m.summary(records,'VAN','2027-07-06'),{entries:2,unresolved:1})
 assert.deepEqual(m.summary(records,'VIC','2027-07-06'),{entries:0,unresolved:0})
})

test('a pasted name can have accents, punctuation and words in either order',()=>{
 const ship={ship:'Celebrity Xcel',calls:[['VAN','2027-05-07']]}
 assert.equal(m.matches(ship,'','xcél, CELEB'),true)
 assert.equal(m.matches(ship,'VIC','xcel'),false)
 assert.equal(m.matches(ship,'','-'),false)
 assert.equal(m.matches(ship,'','celebrity star'),false)
 assert.equal(m.matches(ship,'','celebrity x'),true)
})
