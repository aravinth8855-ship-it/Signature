// Dependency-free regression checks for editorial filtering, blank fields and sidebar callbacks.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const user = 'b2b-media-user/src/';
const backend = 'b2b-media-backend/';
const admin = 'b2b-admin-panel/src/';
const category = vm.runInNewContext(read(user+'utils/articleCategory.js').replace(/export function/g,'function')+'\n;({isEditorialLabel,articleIndustry})');
for(const label of ['Editorial',' editorial TEAM ','VARTHA Editorial Team','Editorial Desk','ஆசிரியர் குழு','தலையங்கம்']) {
  assert.equal(category.articleIndustry({business:{industry:label}}),'');
}
for(const label of ['Technology','Investment','Textiles','Editorial Services']) assert.equal(category.articleIndustry({business:{industry:label}}),label);
assert.equal(category.articleIndustry({}), 'Business');
const callbacks = [];
const router = Object.fromEntries(['get','post','put','delete'].map(method => [method,(url,...handlers)=>callbacks.push({method,url,handlers})]));
const noop = ()=>{};
const context = {module:{exports:{}},require(id){
  if(id==='express') return {Router:()=>router};
  if(id.includes('businessController')) return new Proxy({}, {get:()=>noop});
  if(id.endsWith('/auth')) return {authenticate:noop,optionalAuth:noop,authorize:()=>noop};
  if(id.endsWith('/upload')) return {uploadFields:()=>noop};
  if(id.endsWith('/validate')) return {validate:()=>noop,numericId:noop};
  if(id.endsWith('/validators')) return {business:{create:[],update:[]}};
  if(id.endsWith('/constants')) return {ROLES:{BUSINESS_ADMIN:'BUSINESS_ADMIN',SUPER_ADMIN:'SUPER_ADMIN'}};
  throw new Error(id);
}};
vm.runInNewContext(read(backend+'routes/business.js'),context);
const pick = require(path.join(root,backend,'utils/pick.js'));
for(const route of callbacks.filter(r=>r.method==='put'||r.method==='post')) {
  const fn = route.handlers.find(h=>h.name==='normalizeOptionalFields');
  assert.ok(fn,route.url);
  const req = {body:{companyName:'Test',website:'   ',story:' \n '}};
  let next=false; fn(req,{},()=>{next=true}); assert.ok(next);
  assert.deepEqual(pick(req.body,['companyName','website','story']),{companyName:'Test',website:null,story:null});
  const partial = {body:{companyName:'New'}};fn(partial,{},noop);assert.ok(!('website' in partial.body));
  const supplied = {body:{website:' https://example.com ',story:' A story '}};fn(supplied,{},noop);assert.equal(supplied.body.website,'https://example.com');assert.equal(supplied.body.story,'A story');
}
const endpoints=read(user+'api/endpoints.js');
const formSource=endpoints.slice(endpoints.indexOf('export function toFormData')).replace('export function','function');
const convert=vm.runInNewContext(formSource+'\n;toFormData',{File,FormData});
const payload={companyName:'Demo',website:'',story:'',logo:new File(['logo'],'logo.png'),phone:''};
const fd=convert(payload,['website','story']);assert.equal(fd.get('website'),'');assert.equal(fd.get('story'),'');assert.equal(fd.get('phone'),null);assert.ok(fd.get('logo') instanceof File);
assert.deepEqual(convert({companyName:'Demo',website:'',story:''}),{companyName:'Demo',website:'',story:''});
const layout=read(admin+'layouts/AdminLayout.js');assert.ok(layout.includes('onNavigate={()=>setDrawerOpen(false)}'));assert.ok(layout.includes('useState(false)'));assert.ok(!layout.includes('matchMedia'));
const sidebar=read(admin+'layouts/SidebarContent.js');assert.ok(sidebar.includes('onClick={onNavigate}'));
for(const file of ['pages/DashboardPage.jsx','components/Dashboard/BusinessSetupForm.jsx','components/Dashboard/BusinessApproval.jsx']) assert.ok(!/[\u0b80-\u0bff]/.test(read(user+file)),file);
const form=read(user+'components/Dashboard/BusinessSetupForm.jsx');assert.ok(form.includes('Website (Optional)'));assert.ok(form.includes('Company Story (Optional)'));
console.log('PASS: editorial label filtering, business route normalization, nullable clearing, multipart blank handling, English dashboard source, sidebar callback contract.');
