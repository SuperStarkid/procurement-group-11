const {spawn,execFileSync}=require('child_process'),fs=require('fs'),crypto=require('crypto'),assert=require('node:assert/strict')
const rand=()=>crypto.randomBytes(18).toString('base64url'),wait=t=>new Promise(r=>setTimeout(r,t))
const path=require('node:path')
if(!process.env.MYSQL_BIN || !process.env.JAVA_HOME)throw Error('Set MYSQL_BIN and JAVA_HOME')
const bin=path.resolve(process.env.MYSQL_BIN)+'/',jdk=path.resolve(process.env.JAVA_HOME)+'/bin/'
fs.mkdirSync('test-results',{recursive:true})
const dir=fs.mkdtempSync(path.resolve('test-results/run-'))
console.log('Local run folder',dir)
const jar=fs.existsSync('target/procurement-1.0.jar')?'target/procurement-1.0.jar':'procurement-1.0.jar'
assert.ok(fs.existsSync(jar))
const base=process.argv.includes('post')?'http://127.0.0.1:8081':'http://127.0.0.1:8080',port=process.argv.includes('post')?'33821':'33822'
let db,java,browser,root=''
function sql(input){return execFileSync(bin+'mysql.exe',['--no-defaults','-h','127.0.0.1','-P'+port,'-uroot','--connect-timeout=3'],{input,env:{...process.env,MYSQL_PWD:root},stdio:['pipe','pipe','pipe']})}
function finish(){java?.kill();if(db&&db.exitCode===null&&!root)db.kill();if(root&&db&&db.exitCode===null)try{sql('shutdown')}catch{db.kill()}}
async function main(){
const env={...process.env,SERVER_PORT:new URL(base).port,DB_USER:'proc_app',DB_PASSWORD:rand(),MIGRATION_USER:'proc_migrate',MIGRATION_PASSWORD:rand(),DB_URL:'jdbc:mysql://127.0.0.1:'+port+'/procurement'}
execFileSync(bin+'mysqld.exe',['--no-defaults','--initialize-insecure','--datadir='+dir+'/data'])
db=spawn(bin+'mysqld.exe',['--no-defaults','--datadir='+dir+'/data','--port='+port,'--bind-address=127.0.0.1','--mysqlx=OFF'],{stdio:'ignore'})
console.log('Starting MySQL...')
for(let i=0;i<40;i++){
 if(db.exitCode!==null)throw Error('db startup')
 await wait(500)
 try{if(sql('SELECT 1;').toString().includes('1'))break}catch{}
}
if(db.exitCode!==null)throw Error('db startup')
const datadir=sql('SELECT @@datadir;').toString().trim().split('\n').pop().trim().replaceAll('\\\\','\\')
assert.equal(require('path').resolve(datadir),require('path').resolve(dir,'data'))
const admin=rand()
sql("ALTER USER 'root'@'localhost' IDENTIFIED BY '"+admin+"';")
root=admin
sql("CREATE DATABASE procurement; CREATE USER 'proc_app'@'localhost' IDENTIFIED BY '"+env.DB_PASSWORD+"';CREATE USER 'proc_migrate'@'localhost' IDENTIFIED BY '"+env.MIGRATION_PASSWORD+"'; GRANT ALL ON procurement.* TO 'proc_migrate'@'localhost';")
sql("GRANT SELECT,INSERT,UPDATE,DELETE ON procurement.* TO 'proc_app'@'localhost';")
java=spawn(jdk+'java.exe',['-jar',jar],{env,stdio:['ignore',fs.openSync(dir+'/app.log','w'),'inherit']})
for(let i=0;i<80;i++){await wait(1000);if(java.exitCode!==null)throw Error('server startup');if(fs.readFileSync(dir+'/app.log','utf8').includes('Started Application'))break}
if(process.argv.includes('post')){
const data=await new Promise((resolve,reject)=>require('newman').run({collection:JSON.parse(fs.readFileSync('workflow.postman_collection.json')),environment:{values:[{key:'origin',value:base}]},reporters:[]},(err,r)=>err?reject(err):resolve(r.run)))
let lines=data.executions.map(x=>({name:x.item.name,method:x.request.method,url:x.request.url.toString(),body:x.request.body?.raw||'',status:x.response?.code,result:x.response?.stream.toString()||'',assertions:x.assertions?.length,passed:x.assertions?.every(a=>!a.error)}))
fs.writeFileSync(dir+'/newman.json',JSON.stringify(lines,null,2));console.log(lines.map(x=>[x.name,x.status,x.passed]));assert.equal(data.failures.length,0);assert.equal(lines.length,21);assert.ok(lines.every(x=>x.passed&&x.assertions>0));finish();return}
try{sql('USE procurement;\n'+fs.readFileSync('sample.sql','utf8'))}catch(e){console.log(e.stderr.toString().slice(0,220));throw e}
console.log('Ready')
const refresh=async n=>{
 const path=p.url()
 const r=await p.reload()
 assert.equal(r.status(),200);assert.equal(p.url(),path)
 await p.waitForSelector('tbody tr')
 note(n+'-refresh',[r.status(),p.url()])
 await shot(n+'-refresh')
}
browser=await require('playwright-core').chromium.launch({channel:'chrome',headless:true})
const context=await browser.newContext({viewport:{width:1440,height:820}}),p=await context.newPage()
p.setDefaultTimeout(9000)
const out=dir+'/evidence/'
fs.mkdirSync(out,{recursive:true})
const log=[],shots=[],note=(name,data)=>{log.push({name,data});console.log(name,JSON.stringify(data));fs.writeFileSync(out+'observations.json',JSON.stringify(log,null,2))}
const click=t=>p.getByText(t,{exact:true}).first().click(),see=t=>p.getByText(t,{exact:true}).first().waitFor(),body=()=>p.innerText('body')
const shot=async n=>{await wait(220);await p.screenshot({path:out+n+'.png',fullPage:true,animations:'disabled'});shots.push(n);console.log(n)}
const http=async(path,method='GET',data)=>p.evaluate(async({path,method,data})=>{
 const headers={'Content-Type':'application/json'}
 const r=await fetch(path,{method,headers,body:JSON.stringify(data)})
 return [r.status,await r.json().catch(()=>null)]
},{path,method,data})
const api=async path=>(await http('/api/'+path))[1]
const nav=async name=>{await p.locator('nav a').getByText(name,{exact:true}).click();await wait(200)}
const fill=async data=>{for(const [f,v] of Object.entries(data)){
 const el=p.locator('#'+f)
 if(await el.evaluate(x=>x.tagName==='SELECT')){
 const opt=(await el.locator('option').allTextContents()).find(x=>x.startsWith(v))
 if(!opt)throw Error('Missing option '+f+' '+v)
 await el.selectOption({label:opt})
 }else await el.fill(String(v))
}}
const create=async(name,data)=>{await nav(name);await p.getByRole('button',{name:/New /}).click();await fill(data)}
const save=async(code=200)=>{const r=p.waitForResponse(r=>['POST','PUT'].includes(r.request().method())&&r.url().includes('/api/'));await click('Save');const response=await r;assert.equal(response.status(),code);await p.waitForSelector(code<300?'.alert-success':'.alert-danger');return response.json()}
const edit=async(id,data)=>{await click(id);await click('Edit');await fill(data)}
const back=async()=>{await click('Back to list');await wait(180)}
const dash=async n=>{await nav('Dashboard');await p.waitForSelector('.line');note(n,await p.locator('.card b').allTextContents());await shot(n)}
const reject=async(n,code)=>{const r=await save(code);note(n,[code,r.message]);await shot(n);await back()}
try{
assert.equal((await p.goto(base)).status(),200);await see('Purchasing overview');await p.waitForSelector('.line')
note('01b-baseline',await p.locator('.card b').allTextContents());await shot('01b-baseline')
const css=async label=>{
 const state=await p.evaluate(()=>({display:getComputedStyle(document.querySelector('nav')).display,color:getComputedStyle(document.querySelector('nav')).backgroundColor,bootstrap:getComputedStyle(document.documentElement).getPropertyValue('--bs-blue'),inlineLoad:document.querySelectorAll('link[onload]').length}))
 note('style-'+label,state);assert.equal(state.display,'flex');assert.equal(state.color,'rgb(16, 47, 54)');assert.ok(state.bootstrap);assert.equal(state.inlineLoad,0)
}
await css('dashboard')
for(const path of ['/suppliers','/quotations']){
 const r=await p.goto(base+path);assert.equal(r.status(),200);await p.waitForSelector('tbody tr');await css(path.slice(1));note(path,r.status())
}
note('unknown-path',(await http('/not-an-application-route'))[0])
const sup={supplierCode:'SUP-201',companyName:'Apex Safety Equipment',contactPerson:'Sales Team',email:'sales@apex.example',phone:'9000000001',address:'12 Industrial Estate',city:'Chennai',status:'Active'}
await create('Suppliers',sup);await css('form')
await fill({email:'not-valid',phone:'--------'});await p.locator('#address').focus()
await see('Enter a valid Email.');await see('Enter a valid Phone.');await shot('08-invalid')
assert.ok(await p.getByText('Save',{exact:true}).isDisabled())
await fill({phone:sup.phone})
assert.ok(await p.getByText('Save',{exact:true}).isDisabled())
await fill({email:sup.email});note('invalid-contact-blocked',true);await shot('02a-form');await save(201);await back()
await create('Suppliers',{supplierCode:'SUP-202',companyName:'Prime Industrial Supplies',contactPerson:'Procurement Desk',email:'sales@prime.example',phone:'9000000002',address:'45 Manufacturing Park',city:'Bengaluru',status:'Active'})
const supplier=await save(201);await back();await p.fill('desk-table input','SUP-20');await shot('02b-list')
await create('Suppliers',{...sup,companyName:'Duplicate test'});await reject('03-duplicate',409)
const product={sku:'PPE-101',productName:'Industrial Safety Helmet',description:'IS-certified protective safety helmet',unit:'Piece',standardPrice:500,status:'Active'}
await create('Products',product);const prod=await save(201);await shot('04-created')
await click('Edit');await fill({standardPrice:550});await shot("05-edit");await save();await refresh('05');await click('PPE-101');await see('550');await shot('05-reloaded');await back()
await create('Products',{...product,sku:'PPE-NEG',standardPrice:-500});await p.locator('#status').focus()
await p.locator('small.text-danger').first().waitFor();note('06-negative',[await p.getByText('Save',{exact:true}).isDisabled(),(await http('/api/products','POST',{...product,sku:'PPE-NEG',standardPrice:-500}))]);await shot('06-negative');

const today='2026-12-20'
await create('Requisitions',{requestNumber:'PR-501',productId:'PPE-101',quantity:50,estimatedPrice:550,requestDate:today,department:'Manufacturing',requestedBy:'Production Supervisor',requiredDate:'2027-01-19',remarks:'Safety helmets for production employees',status:'Open'})
await shot('07a-request');const {id:rid,...req}=await save(201);await shot('07b-open')
assert.equal((await api('requisitions/'+rid)).status,'Open');await dash('07c-count')
for(let i=1;i<=2;i++){
 await create('Quotations',{quotationNumber:'QT-50'+i,requisitionId:'PR-501',supplierId:'SUP-20'+i,quotationDate:today,validityDate:'2027-01-04',quotedAmount:i===1?25000:23500,deliveryDays:i===1?7:10,status:'Pending'})
 await save(201);await shot('09'+(i===1?'a':'b')+'-quote');await back()
}
await dash('09c-pending');await nav('Quotations')
await p.locator('section select').selectOption({label:'PR-501'});await p.locator('th').filter({hasText:'Quoted amount'}).click()
note('10-sort',await p.locator('tbody tr').allTextContents());await shot('10a-compare')
for(const [id,status] of [['QT-501','Rejected'],['QT-502','Accepted']]){await edit(id,{status});await save();await back()}
await shot('10b-selection')
const order={poNumber:'PO-501',requisitionId:'PR-501',supplierId:'SUP-202',quantity:50,orderDate:today,expectedDeliveryDate:'2026-12-30',totalAmount:23500,status:'Open'}
await create('Purchase orders',order);await fill({expectedDeliveryDate:'2026-12-10'})
assert.ok(await p.getByText('Save',{exact:true}).isDisabled())
await see('Choose 2026-12-20 or later.')
note('invalid-date-blocked',true);await shot('19-invalid')
await fill({expectedDeliveryDate:order.expectedDeliveryDate});await reject('11-before-approval',400);
await nav('Requisitions');await edit('PR-501',{status:'Approved'});await save();await refresh('12');await click('PR-501');await see('Approved');await shot('12-approved');
await create('Purchase orders',order);const po=await save(201);await shot('13a-order');await dash('13b-outstanding')
await create('Purchase orders',{...order,poNumber:'PO-502',quantity:10,totalAmount:4700});await reject('14-quantity',400)
await edit('PO-501',{status:'Shipped',expectedDeliveryDate:'2027-01-01'});await shot('15-edit');await save();await refresh('15');await click('PO-501');await see('Shipped');await see('2027-01-01');await shot('15a-shipped');await dash('15b-outstanding')
await nav('Purchase orders');await edit('PO-501',{status:'Delivered'});await save();await shot('16a-delivered');await dash('16b-outstanding')
await nav('Purchase orders');await edit('PO-501',{totalAmount:25000});await reject('17-final',400);
await nav('Requisitions');await edit('PR-501',{status:'Closed'});await save();await shot('18a-closed');await dash('18b-dashboard');
await create('Products',{...product,sku:'TEST-001',productName:'Temporary Test Product',description:'Deletion testing',standardPrice:100,status:'Test'})
const test=await save(201);await click('Delete');await shot('20a-confirm')
const del=p.waitForResponse(r=>r.request().method()==='DELETE');await p.click('.btn-danger');note('20-delete',[(await del).status(),(await http('/api/products/'+test.id))[0]]);await p.fill('desk-table input','TEST-001');await shot('20b-removed')
await nav('Suppliers');await click('SUP-202');await see('Edit');note('21-protected',[await p.getByText('Delete',{exact:true}).count(),await http('/api/suppliers/'+supplier.id+'?version='+supplier.version,'DELETE')]);await shot('21-supplier')
assert.match(log.at(-1).data[1][1].message,/Deactivate/)
const changed=p.waitForResponse(r=>r.request().method()==='PUT')
await click('Deactivate');assert.equal((await changed).status(),200);await see('Supplier deactivated');await see('Inactive');await shot('21-inactive')
assert.equal((await api('suppliers/'+supplier.id)).status,'Inactive')
note('21-deactivated',supplier.id)
for(const resource of ['products','requisitions','suppliers','quotations','purchase-orders']){
 const row=(await api(resource))[0]
 const result=await http('/api/'+resource+'/'+row.id+'?version='+row.version,'DELETE')
 assert.equal(result[0],400);assert.match(result[1].message,/referenced|Only drafts/)
 note('protected-'+resource,result)
}

const before=await api('purchase-orders/'+po.id)
note('before',before);const ended=new Promise(r=>java.once('exit',r));java.kill();await ended
java=spawn(jdk+'java.exe',['-jar',jar],{env,stdio:['ignore',fs.openSync(dir+'/restart.log','w'),'inherit']})
for(let i=0;i<80;i++){await wait(1000);if(java.exitCode!==null)throw Error('restart failed');if(fs.readFileSync(dir+'/restart.log','utf8').includes('Started Application'))break}
await p.goto(base+'/purchase-orders');await click('PO-501');await see('Delivered');await shot('22-restart')
const after=await api('purchase-orders/'+po.id);assert.deepEqual(after,before);note('restart',after)
fs.writeFileSync(out+'mysql.txt',sql('USE procurement;\n'+fs.readFileSync('verify.sql','utf8')))
for(let path of ['suppliers','products','requisitions','quotations','purchase-orders']){
 let item=(await api(path))[0];assert.deepEqual(await api(path+'/'+item.id),item);note('read-'+path,item.id)
}
for(const [res,labelName,key,code,editField,newValue] of [
 ['suppliers','Suppliers','supplierCode','DROP-S','city','Mumbai'],
 ['products','Products','sku','DROP-P','standardPrice',777],
 ['requisitions','Requisitions','requestNumber','DROP-R','department','Stores'],
 ['quotations','Quotations','quotationNumber','DROP-Q','deliveryDays',4],
 ['purchase-orders','Purchase orders','poNumber','DROP-O','totalAmount',999]
]){
 const {id,version,...copy}=await api(res+'/1')
 const payload={...copy,[key]:code,status:['suppliers','products'].includes(res)?'Test':'Draft'}
 if(res==='purchase-orders')payload.quantity=1
 if(res==='suppliers')payload.email='tmp@example.org'
 const [status,created]=await http('/api/'+res,'POST',payload);assert.equal(status,201)
 await p.goto(base+'/'+res);await see(code)
 const header=p.locator('th').first()
 await header.click();const first=await p.locator('tbody tr td:first-child').allTextContents()
 await header.click();assert.deepEqual(await p.locator('tbody tr td:first-child').allTextContents(),[...first].reverse())
 await p.fill('desk-table input',code);assert.equal(await p.locator('tbody tr').count(),1)
 await edit(code,{[editField]:newValue});const saved=await save()
 assert.equal(saved[editField],newValue);assert.equal((await api(res+'/'+created.id))[editField],newValue)
 await click('Delete');await click('Keep');await click('Delete');await shot('crud-'+res)
 const response=p.waitForResponse(r=>r.request().method()==='DELETE')
 await p.click('.btn-danger');assert.equal((await response).status(),204)
 assert.equal((await http('/api/'+res+'/'+created.id))[0],404)
 note('crud-'+res,{id:created.id,sorted:first,search:code,updated:saved[editField],cancel:true,deleted:204,read:404})
}
await p.setViewportSize({width:390,height:844})
for(const route of ['','suppliers','products','requisitions','quotations','purchase-orders']){
 await p.goto(base+'/'+route);await p.waitForSelector(route?'tbody tr':'.card b');await wait(220)
 const size=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth])
 note('mobile-'+route,size);await shot('mobile-'+(route||'dashboard'))
 if(route){await p.getByRole('button',{name:/New /}).click();await p.waitForSelector('form input')
 note('form-'+route,await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]));if(route==='purchase-orders')await shot('mobile-form')}
}

assert.ok(log.filter(x=>/^(mobile-|form-)/.test(x.name)).every(x=>x.data[0]===x.data[1]))
console.log('FINISHED',shots.length)
}catch(e){process.exitCode=1;console.log(e.stack.slice(0,700), (await body()).slice(-500));await shot('debug')}
finally{await browser.close();finish()}
}
main().catch(e=>{process.exitCode=1;console.log(e.name,e.code||'',e.stack.split('\n').slice(-3));finish()})


