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
