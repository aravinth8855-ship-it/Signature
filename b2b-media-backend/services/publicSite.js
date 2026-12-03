// Optional production frontend hosting and crawler-visible article metadata.
const express=require('express');
const fs=require('fs');
const path=require('path');
const db=require('../models');
const asyncHandler=require('../utils/asyncHandler');
const esc=value=>String(value||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
module.exports=function mountPublicSite(app){
 if(!process.env.PUBLIC_SITE_BUILD_DIR)return;
 const dir=path.resolve(process.env.PUBLIC_SITE_BUILD_DIR), index=path.join(dir,'index.html');
 const origin=new URL(process.env.PUBLIC_SITE_URL).origin;
 const models={stories:db.BusinessStory,strategies:db.BusinessStrategy,achievements:db.Achievement,products:db.Product,resources:db.ResourcePost,enquiries:db.SupplierEnquiry,videos:db.BusinessVideo};
 const absolute=value=>{if(!value)return '';try{const url=new URL(value,origin);return /^https?:$/.test(url.protocol)?url.href:'';}catch{return '';}};
 app.get('/:section/:key',asyncHandler(async(req,res,next)=>{
  const Model=models[req.params.section];if(!Model)return next();
  const key=req.params.key; if(!/^\d+$/.test(key)&&!Model.rawAttributes.slug)return next();
  const where={status:'PUBLISHED',...(/^\d+$/.test(key)?{id:key}:{slug:key})};
  const row=await Model.findOne({where});if(!row)return res.status(404).send('Article not found');
  if(row.businessId&&!(await db.Business.findOne({where:{id:row.businessId,status:'PUBLISHED'}})))return res.status(404).send('Article not found');
  if(row.categoryId&&!(await db.ResourceCategory.findOne({where:{id:row.categoryId,status:'ACTIVE'}})))return res.status(404).send('Article not found');
  const title=row.title||row.name, description=String(row.summary||row.content||row.description||'').replace(/<[^>]*>/g,' ').slice(0,240), image=absolute(row.coverImage||row.image||row.thumbnail), url=absolute(req.path);
  let html=fs.readFileSync(index,'utf8').replace(/<title[^>]*>[\s\S]*?<\/title>/i,'').replace(/<meta\b[^>]*(?:property|name)=["'](?:og:|twitter:)[^>]*>/gi,'');
  const tags=`<title>${esc(title)} | Signature</title><meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(url)}">${image?`<meta property="og:image" content="${esc(image)}">`:''}<meta name="twitter:card" content="${image?'summary_large_image':'summary'}">`;
  return res.type('html').send(html.replace('</head>',tags+'</head>'));
 }));
 app.use(express.static(dir,{index:false}));
 app.get('*',(req,res,next)=>{if(req.path.startsWith('/api/')||req.path.startsWith('/uploads/')||path.extname(req.path))return next();res.sendFile(index);});
};
