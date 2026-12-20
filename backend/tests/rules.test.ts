import {test,expect} from 'vitest'
import {evaluate} from '../src/rules.js'
import sample from './fixtures/manual.json'
const run=(headers=sample.headers as Record<string,string>)=>evaluate({...sample,headers},'https://shop.test/','2026-01-01T00:00:00Z')
test('report-only, expired TLS, individual flags and informational notes',()=>{
const result=run()
expect(result.issues.map(i=>i.rule)).toEqual(['WG01','WG02','WG03','WG04','WG06','WG07','WG08'])
expect(result.facts.cookies).toHaveLength(2)
expect(result.facts.notes).toHaveLength(2)
expect(JSON.stringify(result)).not.toContain('secret')
})
test('enforced policy with ancestors',()=>expect(run({'Content-Security-Policy':"default-src 'self'; frame-ancestors 'none'"}).issues.map(i=>i.rule)).toEqual(['WG01','WG04','WG06','WG07','WG08']))
test('session and JS context',()=>expect(evaluate({...sample,cookies:[{session:true,needsJS:true,flags:'id=; SameSite=Strict'}]},'https://shop.test/','2024-01-01T00:00:00Z').issues.map(i=>i.rule)).toEqual(['WG01','WG02','WG03','WG04','WG05']))
