'use strict';
const {User,Business,BusinessStory,BusinessStrategy,Product,Achievement,Question,Answer,ResourceCategory,ResourcePost,SupplierEnquiry}=require('../models');
const rows=require('../data/luxury-data.json');
module.exports={async up(){
 if(process.env.NODE_ENV==='production'||!['127.0.0.1','localhost'].includes(process.env.DB_HOST||'127.0.0.1')||!/(local|demo|test|dev)/i.test(process.env.DB_NAME||'')) throw Error('Use a dedicated local development database');
 const owner=await User.findOne({where:{email:'demo@business.com'}}); if(!owner)throw Error('Run original demo seeder first');
 const business=await Business.findOne({where:{userId:owner.id}}); if(!business)throw Error('Demo business missing');
 const businessId=business.id; const status='PUBLISHED';
 for(const [i,r] of rows.entries()){
 const publishedAt=new Date(Date.now()-i*60000);
 await BusinessStory.findOrCreate({where:{businessId,title:r.title},defaults:{content:r.content,coverImage:r.image,status,publishedAt}});
 if(i<8)await BusinessStrategy.findOrCreate({where:{businessId,title:r.title},defaults:{content:r.content,coverImage:r.image,status,publishedAt}});
 if(i<6)await Product.findOrCreate({where:{slug:`vartha-sample-product-${i}`},defaults:{businessId,name:r.title,description:r.content,image:r.image,status,launchDate:publishedAt.toISOString().slice(0,10)}});
 if(i<4)await Achievement.findOrCreate({where:{businessId,title:r.title},defaults:{description:r.content,image:r.image,status}});
 if(i<5){const [q]=await Question.findOrCreate({where:{userId:owner.id,title:r.title},defaults:{description:r.content,category:'Business',status}});await Answer.findOrCreate({where:{questionId:q.id,userId:owner.id,answer:r.content},defaults:{status}});}
 if(i<5){const cat=await ResourceCategory.findOne({where:{slug:'marketing'}});if(cat)await ResourcePost.findOrCreate({where:{slug:`vartha-sample-resource-${i}`},defaults:{categoryId:cat.id,title:r.title,summary:r.content,content:r.content,coverImage:r.image,status,publishedAt,createdBy:owner.id}});}
 }
 // Fill missing covers on the original demo records only.
 for(const [Model,field,titleField,title] of [[BusinessStory,'coverImage','title','How we started from a home kitchen'],[Product,'image','name','Ragi Crunch'],[Achievement,'image','title','State MSME Excellence Award']]){const item=await Model.findOne({where:{businessId,[titleField]:title}});if(item&&!item[field])await item.update({[field]:rows[1].image});}
},async down(){throw Error('Sample removal is intentionally manual to protect edited records');}};
