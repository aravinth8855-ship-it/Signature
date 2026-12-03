'use strict';
// Explicit local editorial import: preserve existing users and business submissions.
const {Op}=require('sequelize');
const db=require('../models');
const rows=require('../data/verified-editorial.json');
module.exports={async up(){
 if(process.env.NODE_ENV==='production'||!['127.0.0.1','localhost'].includes(process.env.DB_HOST||'127.0.0.1')||!/(local|test|dev)/i.test(process.env.DB_NAME||'')) throw Error('Import requires a local development database');
 await db.sequelize.transaction(async transaction=>{
 const opts={transaction};
 const demo=await db.Business.findOne({where:{slug:'sunrise-foods'},...opts});
 // Hide only the known development fixture business and its demo posts. No destructive changes.
 if(demo){
   for(const M of [db.BusinessStory,db.BusinessStrategy,db.Product,db.Achievement,db.SupplierEnquiry,db.BusinessVideo]) await M.update({status:'DRAFT'},{where:{businessId:demo.id},validate:false,...opts});
   await demo.update({status:'DRAFT'},opts);
 }
 const owner=await db.User.findOne({where:{email:'demo@business.com'},...opts});
 if(owner){await db.Question.update({status:'DRAFT'},{where:{userId:owner.id},...opts});await db.Answer.update({status:'DRAFT'},{where:{userId:owner.id},...opts});}
 await db.ResourcePost.update({status:'DRAFT'},{where:{[Op.or]:[{slug:{[Op.like]:'vartha-sample-%'}},{slug:{[Op.like]:'vartha-demo-%'}},{title:{[Op.like]:'[Demo]%'}},{title:{[Op.like]:'[Sample]%'}},{slug:{[Op.in]:['5-marketing-strategies-for-msmes','latest-gst-update']}}]},...opts});
 const status='PUBLISHED';
 for(const r of rows){
  const date=new Date(r.date.length===10?r.date+'T00:00:00+05:30':r.date);const common={businessId:null,status};
  if(r.kind==='story'||r.kind==='achievement'||r.kind==='product') await db.BusinessStory.findOrCreate({where:{businessId:null,title:r.title},defaults:{...common,content:r.body,coverImage:r.image,publishedAt:date},...opts});
  if(r.kind==='strategy'||r.key==='guide-business-strategy'||r.key==='guide-finance'||r.key==='guide-marketing') await db.BusinessStrategy.findOrCreate({where:{businessId:null,title:r.title},defaults:{...common,content:r.body,coverImage:r.image,publishedAt:date},...opts});
  if(r.kind==='achievement') await db.Achievement.findOrCreate({where:{businessId:null,title:r.title},defaults:{...common,description:r.body,image:r.image,awardDate:r.date.slice(0,10)},...opts});
  if(r.kind==='product') await db.Product.findOrCreate({where:{slug:'editorial-'+r.key},defaults:{...common,name:r.title,description:r.body,image:r.image,launchDate:r.date.slice(0,10)},...opts});
  await db.BusinessStory.update({coverImage:r.image},{where:{businessId:null,title:r.title},...opts});
  await db.BusinessStrategy.update({coverImage:r.image},{where:{businessId:null,title:r.title},...opts});
  await db.Achievement.update({image:r.image},{where:{businessId:null,title:r.title},...opts});
  await db.Product.update({image:r.image},{where:{slug:'editorial-'+r.key},...opts});
  if(r.kind==='resource'||r.kind==='strategy'){
   await db.ResourcePost.update({coverImage:r.image},{where:{slug:'editorial-'+r.key},...opts});
   const cat=await db.ResourceCategory.findOne({where:{slug:r.category},...opts}); if(!cat) throw Error('Missing category '+r.category);
   await db.ResourcePost.findOrCreate({where:{slug:'editorial-'+r.key},defaults:{categoryId:cat.id,title:r.title,summary:r.body,content:r.body,coverImage:r.image,status,publishedAt:date},...opts});
  }
 }
 await db.BusinessVideo.findOrCreate({where:{businessId:null,title:'Business agreements: StartupTN expert talk'},defaults:{businessId:null,status,title:'Business agreements: StartupTN expert talk',description:'StartupTN expert series on business agreements.',type:'YOUTUBE',youtubeUrl:'https://www.youtube.com/watch?v=fvNDMW0c2V8'},...opts});
 });
},async down(){throw Error('No automatic rollback: editorial records and existing data are preserved. Restore your database backup if needed.');}};
