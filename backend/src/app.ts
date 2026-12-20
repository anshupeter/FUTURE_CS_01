import express,{type ErrorRequestHandler} from 'express'
import {rateLimit} from 'express-rate-limit'
import helmet from 'helmet'
import {ZodError} from 'zod'
import {database} from './db.js'
import {create,Fault,check,scope,review} from './schema.js'
import {parseImport} from './imports.js'
import {render} from './report.js'
export function application(file:string){
 const store=database(file),app=express()
 app.use(helmet({strictTransportSecurity:false,contentSecurityPolicy:{directives:{upgradeInsecureRequests:null,defaultSrc:["'self'"],connectSrc:["'self'"]}}}))
 app.use((req,res,next)=>{
 const host='127.0.0.1:'+req.socket.localPort
 check(req.headers.host===host&&(!req.headers.origin||req.headers.origin==='http://'+host)&&(!req.headers['sec-fetch-site']||['none','same-origin'].includes(req.headers['sec-fetch-site'])),'Local requests only.',403)
 res.set('Cache-Control','no-store')
 next()
 })
 app.use('/api',rateLimit({windowMs:60000,limit:120,message:{error:{code:'LIMIT',message:'Retry in one minute.'}}}),express.json({limit:'1mb',inflate:false}))
 const root='/api/assessments',one=root+'/:id'
 app.get(root,(_,res)=>res.json(store.list()))
 app.post(root,(req,res)=>{
 const s=create.parse(req.body)
 scope(s,s.target)
 res.status(201).json(store.add(s))
 })
 app.get(one,(req,res)=>res.json(store.get(String(req.params.id))))
 app.get(one+'/findings',(req,res)=>res.json(store.get(String(req.params.id)).findings))
 app.delete(one,(req,res)=>{store.remove(store.get(String(req.params.id)).id);res.status(204).end()})
 app.post(one+'/check',()=>{throw new Fault('Live checks disabled. Import DevTools evidence.',403)})
 app.post(one+'/import',(req,res)=>{
 const s=store.get(String(req.params.id))
 let rows
 try{rows=parseImport(s,req.body)}catch(e){if(e instanceof Fault)throw e;throw new Fault('Check the evidence format, version and UTC date.')}
 store.save(s.id,rows)
 res.json(store.get(s.id))
 })
 app.patch('/api/findings/:id',(req,res)=>{
 const b=review.parse(req.body)
 store.update(String(req.params.id),b)
 res.json(store.get(b.assessmentId))
 })
 app.get(one+'/export',(req,res)=>{
 const f=req.query.format
 check(typeof f==='string'&&['markdown','json','html'].includes(f),'Unknown report type.')
 const s=store.get(String(req.params.id))
 res.attachment('webguard-'+(s.synthetic?'synthetic-':'')+s.id+'.'+(f==='markdown'?'md':f)).send(render(s,f))
 })
 app.use(express.static('dist/public'))
 app.use(()=>{throw new Fault('Not found.',404)})
 const errors:ErrorRequestHandler=(e,req,res,next)=>{
 const status=e instanceof Fault?e.status:e instanceof ZodError?400:e.status===413?413:e.status===400?400:500
 res.status(status).json({error:{code:'WG'+status,message:e instanceof Fault?e.message:status===413?'Import exceeds size limit.':status===400?'Check the scope, permission and plain text fields. Remove special characters or sensitive data.':'Local operation failed.'}})
 }
 app.use(errors)
 return {app,store}
}

