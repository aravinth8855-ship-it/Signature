'use strict';
const {User,Business,BusinessStory,BusinessStrategy,Product,Achievement,Question,Answer,ResourceCategory,ResourcePost}=require('../models');
const {Op}=require('sequelize');
const prefix='[Demo] ';
const image='/uploads/images/editorial-business.jpg';
const stories=[
 ['Digital payments and small businesses','UPI provides interoperable digital payments in India. Small retailers can use transaction records to reconcile sales. Source: NPCI, https://www.npci.org.in/what-we-do/upi/product-overview'],
 ['A guide to registering a small enterprise','The Udyam portal provides online MSME registration. Founders should consult the official eligibility rules before applying. Source: Ministry of MSME, https://udyamregistration.gov.in/'],
 ['Open networks and online commerce','ONDC aims to enable interoperable digital commerce. Small sellers can explore participating network providers. Source: ONDC, https://ondc.org/'],
 ['Building a stronger startup ecosystem','Startup India provides information on recognition and support for eligible startups. Founders should review the official requirements. Source: https://www.startupindia.gov.in/']
];
module.exports={async up(){
 if(process.env.NODE_ENV==='production'||!['localhost','127.0.0.1'].includes(process.env.DB_HOST||'127.0.0.1'))throw Error('Development samples require a local database');
 const owner=await User.findOne({where:{email:'demo@business.com'}});if(!owner)throw Error('Run the original demo seeder first');
 const business=await Business.findOne({where:{userId:owner.id}});if(!business)throw Error('Demo business missing');
 const businessId=business.id;const now=new Date();
 for(const [title,content] of stories)await BusinessStory.findOrCreate({where:{businessId,title:prefix+title},defaults:{content,coverImage:image,status:'PUBLISHED',publishedAt:now}});
 await BusinessStrategy.findOrCreate({where:{businessId,title:prefix+'Build a cash-flow dashboard'},defaults:{content:'Illustrative business advice: track incoming payments, expenses and outstanding invoices each week.',coverImage:image,status:'PUBLISHED',publishedAt:now}});
 await Product.findOrCreate({where:{slug:'editorial-demo-millet-box'},defaults:{businessId,name:prefix+'Millet snack variety box',description:'Fictional product for testing the product layout.',image,status:'PUBLISHED',launchDate:'2026-12-01'}});
 await Achievement.findOrCreate({where:{businessId,title:prefix+'Small business sustainability milestone'},defaults:{description:'Fictional milestone for layout testing: a business introduces reusable packaging.',image,status:'PUBLISHED'}});
 const [q]=await Question.findOrCreate({where:{userId:owner.id,title:prefix+'How can a small business manage cash flow?'},defaults:{description:'What practical steps help track invoices and expenses?',category:'Finance',status:'PUBLISHED'}});
 await Answer.findOrCreate({where:{questionId:q.id,userId:owner.id,answer:'Review cash balances weekly and track overdue invoices.'},defaults:{status:'PUBLISHED'}});
 const category=await ResourceCategory.findOne({where:{slug:'marketing'}});if(category)await ResourcePost.findOrCreate({where:{slug:'editorial-demo-customer-research'},defaults:{categoryId:category.id,title:prefix+'Customer research checklist',summary:'A practical guide for small businesses.',content:'Interview customers, compare their needs and test your message.',coverImage:image,status:'PUBLISHED',publishedAt:now,createdBy:owner.id}});
},async down(){const owner=await User.findOne({where:{email:'demo@business.com'}});if(!owner)return;const business=await Business.findOne({where:{userId:owner.id}});if(!business)return;for(const Model of [BusinessStory,BusinessStrategy,Achievement])await Model.destroy({where:{businessId:business.id,title:{[Op.like]:'[Demo] %'}}});await Product.destroy({where:{businessId:business.id,slug:'editorial-demo-millet-box'}});const q=await Question.findOne({where:{userId:owner.id,title:prefix+'How can a small business manage cash flow?'}});if(q){await Answer.destroy({where:{questionId:q.id,userId:owner.id}});await q.destroy()}await ResourcePost.destroy({where:{slug:'editorial-demo-customer-research'}})}};
