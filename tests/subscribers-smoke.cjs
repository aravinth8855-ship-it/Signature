// Dependency-free controller contract tests. Models are mocked; no database is modified.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..', 'b2b-media-backend');
const like = Symbol('like');
const rows = Array.from({length:25},(_,i)=>({id:i+1,email:`member${i+1}@example.com`,isActive:i%2===0,createdAt:'2026-01-01'}));
rows.push({id:26,email:'a_b@example.com',isActive:true,createdAt:'2026-01-01'});
const calls = [];
const Subscriber = {
  async findAndCountAll(options) {
    calls.push(options);
    let matched = rows;
    if (options.where.email) {
      const pattern = options.where.email[like].slice(1,-1).replace(/\\([\\%_])/g,'$1');
      matched = rows.filter(r=>r.email.includes(pattern));
    }
    return {rows:matched.slice(options.offset,options.offset+options.limit),count:matched.length};
  },
  async count(options) { return options?.where ? rows.filter(r=>r.isActive).length : rows.length; },
  async findByPk(id) {const row=rows.find(r=>r.id===Number(id));return row&&{update:async changes=>Object.assign(row,changes)};}
};
const utils = name => require(path.join(root,'utils',name));
const context = {exports:{},require(id) {
  if(id==='sequelize')return {Op:{like}};
  if(id==='../models')return {Subscriber};
  if(id==='../utils/asyncHandler')return utils('asyncHandler');
  if(id==='../utils/AppError')return utils('AppError');
  if(id==='../utils/response')return utils('response');
  if(id==='../utils/pagination')return utils('pagination');
  return {};
}};
vm.runInNewContext(fs.readFileSync(path.join(root,'controllers/adminController.js'),'utf8'),context);
function call(fn,req) {return new Promise((resolve,reject)=>{const res={status(){return this},json(payload){resolve(payload.data)}};fn(req,res,reject);});}
(async()=>{
  const first = await call(context.exports.listSubscribers,{query:{page:1,limit:12}});
  assert.equal(first.items.length,12);assert.equal(first.pagination.totalPages,3);assert.equal(first.statistics.total,26);assert.equal(first.statistics.active,14);assert.equal(first.statistics.inactive,12);
  const second = await call(context.exports.listSubscribers,{query:{page:2,limit:12}});assert.equal(second.items[0].id,13);
  const search = await call(context.exports.listSubscribers,{query:{search:'member25'}});assert.equal(search.pagination.total,1);assert.equal(search.statistics.total,26);
  await call(context.exports.listSubscribers,{query:{search:'a_b'}});assert.equal(calls.at(-1).where.email[like],'%a\\_b%');
  await call(context.exports.updateSubscriber,{params:{id:1},body:{isActive:false}});
  const changed=await call(context.exports.listSubscribers,{query:{}});assert.equal(changed.statistics.active,13);
  await assert.rejects(call(context.exports.updateSubscriber,{params:{id:1},body:{isActive:true}}),/Only unsubscribe/);
  console.log('PASS: subscriber pagination, filtered count, global statistics, literal search, unsubscribe, no forced resubscribe.');
})().catch(e=>{console.error(e);process.exitCode=1;});
