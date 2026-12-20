import {test,expect,afterAll} from 'vitest'
import {readFileSync} from 'node:fs'
import {application} from '../src/app.js'
const {app,store}=application(':memory:')
import {dispatch} from './http.mjs'
afterAll(()=>{store.db.close()})
const root='/api/assessments'
function req(url:string,body?:unknown,method=body?'POST':'GET',headers={}){
 return dispatch(app,url,JSON.stringify(body),method,{'content-type':'application/json',...headers})
}
const origin='https://shop.test',url=origin+'/'
const input={name:'Practice',target:url,authorized:true,authorizationRef:'Local record',allowedOrigins:[origin],allowedPaths:['/'],portsAuthorized:true,ports:[443],synthetic:true}
const fixture=(n:string)=>readFileSync('backend/tests/fixtures/'+n,'utf8')
const manual={source:'DevTools',version:'1.0',observedAt:'2026-01-01T00:00:00Z',url,confirmed:true,content:fixture('manual.json')}
const xml={...manual,source:'Nmap',content:fixture('nmap.xml')}
const zap={...manual,source:'ZAP',content:fixture('zap.json')}
test('permission, origin, scope and disabled live checks',async()=>{
 for(const override of [{authorized:false},{portsAuthorized:false},{allowedOrigins:['https://127.0.0.1']},{target:url+'private'},{target:origin+':8080/'}])expect((await req(root,{...input,...override})).ok).toBe(false)
 expect((await req(root,undefined,'GET',{origin:'https://other.test'})).status).toBe(403)
 expect((await req(root+'/any/check',{url})).status).toBe(403)
})
test('reject malformed data, DTD, wrong ports, oversized and out of scope records',async()=>{
 const path=root+'/'+(await (await req(root,input)).json()).id
 for(const b of [{...manual,content:'{'},{...xml,content:'<!DOCTYPE test>'+xml.content},{...xml,content:'<x>'},{...xml,content:xml.content.replace('443','80')},{...zap,content:zap.content.replace(url,url+'else')}]){
 expect((await req(path+'/import',b)).ok).toBe(false)}
 expect((await req(path+'/import',{...manual,content:'a'.repeat(1100000)})).status).toBe(413)
 expect(store.get(path.split('/').at(-1)!).observations).toHaveLength(0)
 await req(path,undefined,'DELETE')
})
test('atomic evidence, deduplication, review ownership, reports and cascade',async()=>{
 const {id}=await (await req(root,input)).json(),path=root+'/'+id
 for(const b of [xml,manual,manual,zap])expect((await req(path+'/import',b)).status).toBe(200)
 const s=store.get(id)
 expect(s.observations).toHaveLength(4)
 expect(s.findings).toHaveLength(8)
 expect(JSON.stringify(s)).not.toContain('secret')
 const f=s.findings.find(i=>i.rule==='WG08')!
 expect(f.evidence).toHaveLength(2)
 const patch={status:'confirmed',severity:'high',rationale:'Critical service impact documented for training.',assessmentId:id}
 const update=(b:unknown)=>req('/api/findings/'+f.id,b,'PATCH')
 expect((await update({...patch,assessmentId:crypto.randomUUID()})).status).toBe(404)
 expect((await update({...patch,rationale:'too short'})).status).toBe(400)
 expect((await update(patch)).ok).toBe(true)
 for(const format of ['json','html','markdown']){
 const report=await (await req(path+'/export?format='+format)).text()
 expect(report).toContain('SYNTHETIC')
 expect(report).not.toMatch(/secret|<script>|Local record/)
 if(format==='json')expect(JSON.parse(report).counts).toMatchObject({high:1,candidate:7})
 }
 expect((await update({...patch,status:'rejected'})).ok).toBe(true)
 expect((await (await req(path+'/export?format=json')).json()).confirmed).toHaveLength(0)
 expect(store.get(id).events).toHaveLength(2)
 expect((await req(path,undefined,'DELETE')).status).toBe(204)
 for(const table of ['observations','findings','finding_evidence','review_events'])expect(store.db.prepare('SELECT * FROM '+table).all()).toHaveLength(0)
})

